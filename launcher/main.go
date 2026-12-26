// Rift City.exe – ein Programm für alles:
//   - holt das Spiel immer in der neuesten Version von GitHub (mit Zwischenspeicher auf der Festplatte),
//   - liefert es lokal aus und öffnet es in Edge/Chrome im Vollbild,
//   - enthält den Mehrspieler-Server fürs Heimnetz (Protokoll wie server.js).
//
// Im Spiel wählt man unter „Mehrspieler“: Server oder Mitspieler. Das Programm beendet sich mit dem Spiel.
package main

import (
	"bufio"
	"crypto/sha1"
	"crypto/sha256"
	"encoding/base64"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
)

const (
	gameBase    = "https://cappy0815.github.io/riftcity"
	defaultPort = 47800
	maxPlayers  = 8
	version     = "1.4"
)

var port int

// ---------- Spieldateien: GitHub -> Festplatten-Zwischenspeicher -> Browser ----------
type cached struct {
	body  []byte
	ctype string
	etag  string
}

var (
	memCache = map[string]*cached{}
	memMu    sync.Mutex
	client   = &http.Client{Timeout: 120 * time.Second}
	okPath   = regexp.MustCompile(`^/[A-Za-z0-9._\-/]*$`)
	cacheDir = filepath.Join(os.Getenv("LOCALAPPDATA"), "RiftCity", "cache")
)

func base() string {
	if b := os.Getenv("RIFTCITY_BASE"); b != "" { // nur zum Testen
		return b
	}
	return gameBase
}

func diskName(path string) string {
	h := sha256.Sum256([]byte(path))
	return filepath.Join(cacheDir, hex.EncodeToString(h[:12]))
}

func readDisk(path string) *cached {
	meta, err := os.ReadFile(diskName(path) + ".meta")
	if err != nil {
		return nil
	}
	body, err := os.ReadFile(diskName(path) + ".bin")
	if err != nil {
		return nil
	}
	var m struct{ Ctype, Etag string }
	if json.Unmarshal(meta, &m) != nil {
		return nil
	}
	return &cached{body: body, ctype: m.Ctype, etag: m.Etag}
}

func writeDisk(path string, c *cached) {
	if os.MkdirAll(cacheDir, 0o755) != nil {
		return
	}
	meta, _ := json.Marshal(map[string]string{"Ctype": c.ctype, "Etag": c.etag})
	os.WriteFile(diskName(path)+".bin", c.body, 0o644)
	os.WriteFile(diskName(path)+".meta", meta, 0o644)
}

// Pro Programmstart wird jede Datei einmal bei GitHub geprüft (bei gleicher Version nur kurze Antwort 304)
func fetch(path string) (*cached, int, error) {
	memMu.Lock()
	c := memCache[path]
	memMu.Unlock()
	// Spieldatei und Versionsnummer jedes Mal kurz bei GitHub prüfen (304, wenn unverändert), damit Neuladen das Update bringt
	if c != nil && path != "/index.html" && path != "/version.json" {
		return c, 200, nil
	}
	old := readDisk(path)
	if c != nil {
		old = c
	}
	req, _ := http.NewRequest("GET", base()+path, nil)
	if old != nil && old.etag != "" {
		req.Header.Set("If-None-Match", old.etag)
	}
	resp, err := client.Do(req)
	if err != nil {
		if old != nil { // offline: letzte Kopie benutzen
			return old, 200, nil
		}
		return nil, 0, err
	}
	defer resp.Body.Close()
	if resp.StatusCode == 304 && old != nil {
		memMu.Lock()
		memCache[path] = old
		memMu.Unlock()
		return old, 200, nil
	}
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		if old != nil {
			return old, 200, nil
		}
		return nil, 0, err
	}
	n := &cached{body: body, ctype: resp.Header.Get("Content-Type"), etag: resp.Header.Get("ETag")}
	if resp.StatusCode == 200 {
		memMu.Lock()
		memCache[path] = n
		memMu.Unlock()
		writeDisk(path, n)
	}
	return n, resp.StatusCode, nil
}

var lastAlive = time.Now()
var aliveMu sync.Mutex

func serveGame(w http.ResponseWriter, r *http.Request) {
	p := r.URL.Path
	switch p {
	case "/__info": // Spiel fragt: läuft der Starter? Welche Adressen hat dieser Rechner?
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		json.NewEncoder(w).Encode(map[string]any{"app": "riftcity", "version": version, "port": port, "ips": lanIPs()})
		return
	case "/__lan": // Mitspieler-Suche: andere Rift-City-Rechner im Heimnetz per UDP-Rundruf finden
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		json.NewEncoder(w).Encode(map[string]any{"servers": lanSearch()})
		return
	case "/__refresh": // „Update jetzt laden“: Zwischenspeicher leeren, damit das Neuladen die neuen Dateien holt
		memMu.Lock()
		memCache = map[string]*cached{}
		memMu.Unlock()
		w.Header().Set("Cache-Control", "no-store")
		w.WriteHeader(204)
		return
	case "/__alive": // Lebenszeichen des Spiels
		aliveMu.Lock()
		lastAlive = time.Now()
		aliveMu.Unlock()
		w.WriteHeader(204)
		return
	case "/__quit": // Knopf „Spiel beenden“
		w.WriteHeader(204)
		go func() { time.Sleep(300 * time.Millisecond); quit() }()
		return
	}
	if p == "/" || p == "" {
		p = "/index.html"
	}
	if !okPath.MatchString(p) || strings.Contains(p, "..") {
		http.Error(w, "Nicht gefunden", 404)
		return
	}
	c, code, err := fetch(p)
	if err != nil {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.WriteHeader(502)
		fmt.Fprint(w, `<meta charset="utf-8"><body style="font:18px sans-serif;padding:40px;background:#16121f;color:#fff">
<h2>Rift City</h2><p>Das Spiel konnte nicht von GitHub geladen werden. Ist der Rechner mit dem Internet verbunden?</p>
<p>The game could not be loaded from GitHub. Is this computer online?</p></body>`)
		return
	}
	if c.ctype != "" {
		w.Header().Set("Content-Type", c.ctype)
	}
	w.Header().Set("Cache-Control", "no-cache")
	w.WriteHeader(code)
	w.Write(c.body)
}

// ---------- WebSocket (RFC 6455, minimal) ----------
type player struct {
	id, color int
	name      string
	conn      net.Conn
	wmu       sync.Mutex
	ready     bool
	alive     bool
	look      map[string]any
	prog      map[string]any
	state     json.RawMessage
}

type crate struct {
	P json.RawMessage `json:"p,omitempty"`
	V json.RawMessage `json:"v,omitempty"`
	O int             `json:"o"`
}

var (
	mu      sync.Mutex
	players = map[int]*player{}
	crates  = map[string]*crate{}
	nextID  = 1
	start   = time.Now()
)

func now() float64 { return time.Since(start).Seconds() }

func frame(op byte, payload []byte) []byte {
	n := len(payload)
	var h []byte
	switch {
	case n < 126:
		h = []byte{0x80 | op, byte(n)}
	case n < 65536:
		h = []byte{0x80 | op, 126, 0, 0}
		binary.BigEndian.PutUint16(h[2:], uint16(n))
	default:
		h = make([]byte, 10)
		h[0], h[1] = 0x80|op, 127
		binary.BigEndian.PutUint64(h[2:], uint64(n))
	}
	return append(h, payload...)
}

func (p *player) sendRaw(b []byte) {
	p.wmu.Lock()
	defer p.wmu.Unlock()
	p.conn.SetWriteDeadline(time.Now().Add(5 * time.Second))
	p.conn.Write(b)
}

func (p *player) send(v any) {
	b, _ := json.Marshal(v)
	p.sendRaw(frame(1, b))
}

// an alle (außer except) – mu muss gehalten sein
func broadcast(v any, except int) {
	b, _ := json.Marshal(v)
	f := frame(1, b)
	for _, o := range players {
		if o.id != except && o.ready {
			go o.sendRaw(f)
		}
	}
}

func freeColor() int {
	used := map[int]bool{}
	for _, o := range players {
		used[o.color] = true
	}
	for i := 0; i < 8; i++ {
		if !used[i] {
			return i
		}
	}
	return 0
}

var keyOK = regexp.MustCompile(`^[a-zA-Z]{1,12}$`)

func cleanLook(v any) map[string]any {
	m, ok := v.(map[string]any)
	if !ok {
		return nil
	}
	r := map[string]any{}
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for i, k := range keys {
		if i >= 20 {
			break
		}
		if !keyOK.MatchString(k) {
			continue
		}
		switch x := m[k].(type) {
		case float64:
			r[k] = x
		case string:
			if len(x) <= 16 {
				r[k] = x
			}
		}
	}
	return r
}

func cleanName(v any) string {
	s, _ := v.(string)
	s = strings.NewReplacer("<", "", ">", "", "&", "", `"`, "").Replace(s)
	s = strings.TrimSpace(s)
	if r := []rune(s); len(r) > 16 {
		s = string(r[:16])
	}
	if s == "" {
		s = "Spieler"
	}
	return s
}

func logf(format string, a ...any) {
	fmt.Printf("%s  %s\n", time.Now().Format("15:04:05"), fmt.Sprintf(format, a...))
}

func handle(p *player, text []byte) {
	var m map[string]json.RawMessage
	if json.Unmarshal(text, &m) != nil {
		return
	}
	var t string
	json.Unmarshal(m["t"], &t)
	mu.Lock()
	defer mu.Unlock()
	if !p.ready {
		if t != "hello" {
			return
		}
		var name, look any
		json.Unmarshal(m["name"], &name)
		json.Unmarshal(m["look"], &look)
		p.name, p.look, p.ready = cleanName(name), cleanLook(look), true
		list := []map[string]any{}
		for _, o := range players {
			if o.ready && o.id != p.id {
				e := map[string]any{"id": o.id, "name": o.name, "color": o.color, "prog": o.prog, "look": o.look}
				if o.state != nil {
					e["s"] = o.state
				}
				list = append(list, e)
			}
		}
		go p.send(map[string]any{"t": "welcome", "id": p.id, "color": p.color, "time": now(), "players": list, "crates": crates})
		broadcast(map[string]any{"t": "join", "id": p.id, "name": p.name, "color": p.color, "look": p.look}, p.id)
		logf("%s ist beigetreten (%d online)", p.name, len(players))
		return
	}
	str := func(k string) string { var s string; json.Unmarshal(m[k], &s); return s }
	switch t {
	case "state":
		p.state = m["s"]
		broadcast(map[string]any{"t": "state", "id": p.id, "s": m["s"]}, p.id)
	case "crate":
		if c := str("c"); c != "" {
			crates[c] = &crate{P: m["p"], V: m["v"], O: p.id}
			var h bool
			json.Unmarshal(m["h"], &h)
			broadcast(map[string]any{"t": "crate", "id": p.id, "c": c, "p": m["p"], "v": m["v"], "h": h}, p.id)
		}
	case "claim":
		if c := str("c"); c != "" {
			s := crates[c]
			if s == nil {
				s = &crate{}
				crates[c] = s
			}
			s.O = p.id
			broadcast(map[string]any{"t": "claim", "id": p.id, "c": c}, p.id)
		}
	case "reset":
		var list []any
		if json.Unmarshal(m["crates"], &list) == nil {
			for _, k := range list {
				delete(crates, fmt.Sprint(k))
			}
			broadcast(map[string]any{"t": "reset", "id": p.id, "crates": list}, p.id)
		}
	case "chat":
		txt := []rune(str("text"))
		if len(txt) > 160 {
			txt = txt[:160]
		}
		if len(txt) > 0 {
			broadcast(map[string]any{"t": "chat", "id": p.id, "name": p.name, "text": string(txt)}, -1)
		}
	case "prog":
		var money float64
		var done []any
		json.Unmarshal(m["money"], &money)
		json.Unmarshal(m["done"], &done)
		if len(done) > 20 {
			done = done[:20]
		}
		if done == nil {
			done = []any{}
		}
		p.prog = map[string]any{"money": money, "done": done}
		broadcast(map[string]any{"t": "prog", "id": p.id, "prog": p.prog}, p.id)
	case "evt":
		txt := []rune(str("text"))
		if len(txt) > 120 {
			txt = txt[:120]
		}
		broadcast(map[string]any{"t": "evt", "id": p.id, "name": p.name, "text": string(txt)}, p.id)
	case "look":
		var look any
		json.Unmarshal(m["look"], &look)
		p.look = cleanLook(look)
		broadcast(map[string]any{"t": "look", "id": p.id, "look": p.look}, p.id)
	case "ping":
		go p.send(map[string]any{"t": "pong", "time": now(), "ct": m["ct"]})
	}
}

func serveWS(w http.ResponseWriter, r *http.Request) {
	key := r.Header.Get("Sec-WebSocket-Key")
	if key == "" || !strings.EqualFold(r.Header.Get("Upgrade"), "websocket") {
		http.Error(w, "WebSocket erwartet", 400)
		return
	}
	mu.Lock()
	full := len(players) >= maxPlayers
	mu.Unlock()
	if full {
		http.Error(w, "Server voll", 503)
		return
	}
	hj, ok := w.(http.Hijacker)
	if !ok {
		return
	}
	conn, rw, err := hj.Hijack()
	if err != nil {
		return
	}
	sum := sha1.Sum([]byte(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"))
	rw.WriteString("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + base64.StdEncoding.EncodeToString(sum[:]) + "\r\n\r\n")
	rw.Flush()
	if tc, ok := conn.(*net.TCPConn); ok {
		tc.SetNoDelay(true)
	}
	mu.Lock()
	p := &player{id: nextID, conn: conn, color: freeColor(), name: "Spieler", alive: true, prog: map[string]any{"money": 0, "done": []any{}}}
	nextID++
	players[p.id] = p
	mu.Unlock()
	defer func() {
		conn.Close()
		mu.Lock()
		if _, ok := players[p.id]; ok {
			delete(players, p.id)
			if p.ready {
				broadcast(map[string]any{"t": "leave", "id": p.id}, -1)
				logf("%s hat das Spiel verlassen (%d online)", p.name, len(players))
			}
			for _, c := range crates {
				if c.O == p.id {
					c.O = 0
				}
			}
		}
		mu.Unlock()
	}()
	readLoop(p, rw.Reader)
}

func readLoop(p *player, br *bufio.Reader) {
	var frag []byte
	hdr := make([]byte, 2)
	for {
		p.conn.SetReadDeadline(time.Now().Add(45 * time.Second))
		if _, err := io.ReadFull(br, hdr); err != nil {
			return
		}
		fin, op, masked := hdr[0]&0x80 != 0, hdr[0]&0x0f, hdr[1]&0x80 != 0
		n := uint64(hdr[1] & 0x7f)
		if n == 126 {
			b := make([]byte, 2)
			if _, err := io.ReadFull(br, b); err != nil {
				return
			}
			n = uint64(binary.BigEndian.Uint16(b))
		} else if n == 127 {
			b := make([]byte, 8)
			if _, err := io.ReadFull(br, b); err != nil {
				return
			}
			n = binary.BigEndian.Uint64(b)
		}
		if n > 1<<20 {
			return
		}
		var mask [4]byte
		if masked {
			if _, err := io.ReadFull(br, mask[:]); err != nil {
				return
			}
		}
		data := make([]byte, n)
		if _, err := io.ReadFull(br, data); err != nil {
			return
		}
		if masked {
			for i := range data {
				data[i] ^= mask[i&3]
			}
		}
		switch op {
		case 0x8: // Schließen
			p.sendRaw(frame(0x8, nil))
			return
		case 0x9: // Ping
			if len(data) > 125 {
				data = data[:125]
			}
			p.sendRaw(frame(0xA, data))
		case 0xA: // Pong
			mu.Lock()
			p.alive = true
			mu.Unlock()
		case 0x0, 0x1:
			frag = append(frag, data...)
			if len(frag) > 4<<20 {
				return
			}
			if fin {
				handle(p, frag)
				frag = nil
			}
		}
	}
}

// Verbindungen prüfen (wie server.js)
func keepAlive() {
	for range time.Tick(15 * time.Second) {
		mu.Lock()
		for _, p := range players {
			if !p.alive {
				p.conn.Close()
				continue
			}
			p.alive = false
			go p.sendRaw(frame(0x9, nil))
		}
		mu.Unlock()
	}
}

func lanIPs() []string {
	var out []string
	ifs, _ := net.Interfaces()
	for _, i := range ifs {
		if i.Flags&net.FlagUp == 0 || i.Flags&net.FlagLoopback != 0 {
			continue
		}
		addrs, _ := i.Addrs()
		for _, a := range addrs {
			if ipn, ok := a.(*net.IPNet); ok && ipn.IP.To4() != nil && !ipn.IP.IsLinkLocalUnicast() {
				out = append(out, ipn.IP.String())
			}
		}
	}
	return out
}

// ---------- LAN-Suche: UDP-Port 47615, Frage „RIFTCITY?“, Antwort mit Name, Port und Spielerzahl ----------
const lanPort = 47615

type lanServer struct {
	Host    string `json:"host"`
	Port    int    `json:"port"`
	Name    string `json:"name"`
	Players int    `json:"players"`
	Self    bool   `json:"self"`
}

func lanAnswer() {
	c, err := net.ListenUDP("udp4", &net.UDPAddr{Port: lanPort})
	if err != nil {
		logf("LAN-Suche nicht verfügbar: %v", err)
		return
	}
	host, _ := os.Hostname()
	buf := make([]byte, 64)
	for {
		n, from, err := c.ReadFromUDP(buf)
		if err != nil {
			return
		}
		if string(buf[:n]) != "RIFTCITY?" {
			continue
		}
		mu.Lock()
		ready := 0
		for _, p := range players {
			if p.ready {
				ready++
			}
		}
		mu.Unlock()
		b, _ := json.Marshal(map[string]any{"app": "riftcity", "port": port, "name": host, "players": ready, "max": maxPlayers})
		c.WriteToUDP(b, from)
	}
}

func bcastAddrs() []*net.UDPAddr {
	out := []*net.UDPAddr{{IP: net.IPv4bcast, Port: lanPort}}
	ifs, _ := net.Interfaces()
	for _, i := range ifs {
		if i.Flags&net.FlagUp == 0 || i.Flags&net.FlagLoopback != 0 || i.Flags&net.FlagBroadcast == 0 {
			continue
		}
		addrs, _ := i.Addrs()
		for _, a := range addrs {
			ipn, ok := a.(*net.IPNet)
			if !ok || ipn.IP.To4() == nil {
				continue
			}
			ip, m := ipn.IP.To4(), ipn.Mask
			if len(m) == 16 {
				m = m[12:]
			}
			b := make(net.IP, 4)
			for k := 0; k < 4; k++ {
				b[k] = ip[k] | ^m[k]
			}
			out = append(out, &net.UDPAddr{IP: b, Port: lanPort})
		}
	}
	return out
}

func lanSearch() []lanServer {
	c, err := net.ListenUDP("udp4", nil)
	if err != nil {
		return []lanServer{}
	}
	defer c.Close()
	mine := map[string]bool{}
	for _, ip := range lanIPs() {
		mine[ip] = true
	}
	for _, a := range bcastAddrs() {
		c.WriteToUDP([]byte("RIFTCITY?"), a)
	}
	found := map[string]lanServer{}
	deadline := time.Now().Add(1300 * time.Millisecond)
	resent := false
	buf := make([]byte, 512)
	for time.Now().Before(deadline) {
		if !resent && time.Until(deadline) < 950*time.Millisecond {
			resent = true
			for _, a := range bcastAddrs() {
				c.WriteToUDP([]byte("RIFTCITY?"), a)
			}
		}
		c.SetReadDeadline(time.Now().Add(150 * time.Millisecond))
		n, from, err := c.ReadFromUDP(buf)
		if err != nil {
			continue
		}
		var d struct {
			App     string `json:"app"`
			Port    int    `json:"port"`
			Name    string `json:"name"`
			Players int    `json:"players"`
		}
		if json.Unmarshal(buf[:n], &d) != nil || d.App != "riftcity" || d.Port <= 0 {
			continue
		}
		h := from.IP.String()
		if len(d.Name) > 40 {
			d.Name = d.Name[:40]
		}
		found[fmt.Sprintf("%s:%d", h, d.Port)] = lanServer{Host: h, Port: d.Port, Name: d.Name, Players: d.Players, Self: mine[h]}
	}
	out := make([]lanServer, 0, len(found))
	for _, v := range found {
		out = append(out, v)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Players > out[j].Players })
	return out
}

// ---------- Browser ----------
var browserCmd *exec.Cmd

func findBrowser() string {
	env := os.Getenv
	chrome := []string{
		filepath.Join(env("ProgramFiles"), `Google\Chrome\Application\chrome.exe`),
		filepath.Join(env("ProgramFiles(x86)"), `Google\Chrome\Application\chrome.exe`),
		filepath.Join(env("LOCALAPPDATA"), `Google\Chrome\Application\chrome.exe`),
	}
	edge := []string{
		filepath.Join(env("ProgramFiles(x86)"), `Microsoft\Edge\Application\msedge.exe`),
		filepath.Join(env("ProgramFiles"), `Microsoft\Edge\Application\msedge.exe`),
	}
	// Edge hat die natürlichen Online-Stimmen für die Passanten. Wer schon mit Chrome gespielt hat,
	// bleibt bei Chrome: Der Spielstand liegt im Browser-Profil und soll nicht verloren gehen.
	isFile := func(p string) bool { st, err := os.Stat(p); return err == nil && !st.IsDir() }
	marker := filepath.Join(env("LOCALAPPDATA"), "RiftCity", "browser.txt")
	if b, err := os.ReadFile(marker); err == nil && isFile(strings.TrimSpace(string(b))) {
		return strings.TrimSpace(string(b))
	}
	order := append(append([]string{}, edge...), chrome...)
	if isFile(filepath.Join(env("LOCALAPPDATA"), "RiftCity", "Browser", "Local State")) {
		order = append(append([]string{}, chrome...), edge...) // ältere Version: Chrome zuerst
	}
	for _, c := range order {
		if isFile(c) {
			os.MkdirAll(filepath.Dir(marker), 0o755)
			os.WriteFile(marker, []byte(c), 0o644)
			return c
		}
	}
	return ""
}

func openGame(url string) {
	b := findBrowser()
	if b == "" {
		openDefault(url)
		return
	}
	profile := filepath.Join(os.Getenv("LOCALAPPDATA"), "RiftCity", "Browser")
	os.MkdirAll(profile, 0o755)
	browserCmd = exec.Command(b, "--kiosk", url, "--user-data-dir="+profile,
		"--no-first-run", "--no-default-browser-check", "--disable-features=Translate,TranslateUI",
		"--autoplay-policy=no-user-gesture-required", "--overscroll-history-navigation=0",
		"--disable-pinch", "--disable-session-crashed-bubble")
	browserCmd.Start()
	bringToFront()   // Spielfenster nach vorn holen (Windows)
}

func quit() {
	if browserCmd != nil && browserCmd.Process != nil {
		browserCmd.Process.Kill()
	}
	os.Exit(0)
}

func main() {
	gameURL := func(p int) string { return fmt.Sprintf("http://localhost:%d/?kiosk=1", p) }
	// Läuft schon ein Starter? Dann nur ein weiteres Spielfenster öffnen.
	if resp, err := (&http.Client{Timeout: 2 * time.Second}).Get(fmt.Sprintf("http://127.0.0.1:%d/__info", defaultPort)); err == nil {
		var info map[string]any
		ok := json.NewDecoder(resp.Body).Decode(&info) == nil && info["app"] == "riftcity"
		resp.Body.Close()
		if ok && info["version"] == version {
			openGame(gameURL(defaultPort))
			return
		}
		if ok { // ein älterer Starter läuft noch: beenden, damit dieser hier mit frischen Dateien übernimmt
			if r, err := (&http.Client{Timeout: 2 * time.Second}).Get(fmt.Sprintf("http://127.0.0.1:%d/__quit", defaultPort)); err == nil {
				r.Body.Close()
			}
			time.Sleep(1500 * time.Millisecond)
		}
	}
	var ln net.Listener
	for port = defaultPort; port < defaultPort+10; port++ {
		if l, err := net.Listen("tcp", fmt.Sprintf("0.0.0.0:%d", port)); err == nil {
			ln = l
			break
		}
	}
	if ln == nil {
		msgBox("Rift City", "Kein freier Netzwerk-Port gefunden (47800-47809).\nNo free network port found.")
		return
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/ws", serveWS)
	mux.HandleFunc("/", serveGame)
	go keepAlive()
	go lanAnswer()
	go func() {
		srv := &http.Server{Handler: mux, ReadHeaderTimeout: 15 * time.Second}
		srv.Serve(ln)
	}()
	openGame(gameURL(port))
	// Programm endet, wenn das Spiel 40 s lang kein Lebenszeichen mehr sendet (Fenster zu) – erst nach dem Laden prüfen
	time.Sleep(90 * time.Second)
	for range time.Tick(5 * time.Second) {
		aliveMu.Lock()
		gone := time.Since(lastAlive) > 40*time.Second
		aliveMu.Unlock()
		mu.Lock()
		hosting := len(players) > 0
		mu.Unlock()
		if gone && !hosting {
			os.Exit(0)
		}
	}
}
