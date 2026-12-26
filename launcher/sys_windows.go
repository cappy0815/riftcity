//go:build windows

package main

import (
	"os/exec"
	"strings"
	"syscall"
	"time"
	"unsafe"
)

var (
	user32           = syscall.NewLazyDLL("user32.dll")
	pEnumWindows     = user32.NewProc("EnumWindows")
	pGetWindowTextW  = user32.NewProc("GetWindowTextW")
	pIsWindowVisible = user32.NewProc("IsWindowVisible")
	pIsIconic        = user32.NewProc("IsIconic")
	pShowWindow      = user32.NewProc("ShowWindow")
	pSetForeground   = user32.NewProc("SetForegroundWindow")
	pBringToTop      = user32.NewProc("BringWindowToTop")
	pKeybdEvent      = user32.NewProc("keybd_event")
	foundWnd         uintptr
	enumCB           = syscall.NewCallback(func(h, _ uintptr) uintptr {
		if v, _, _ := pIsWindowVisible.Call(h); v == 0 {
			return 1
		}
		buf := make([]uint16, 256)
		n, _, _ := pGetWindowTextW.Call(h, uintptr(unsafe.Pointer(&buf[0])), 256)
		if n > 0 && strings.Contains(syscall.UTF16ToString(buf[:n]), "Rift City") {
			foundWnd = h
			return 0
		}
		return 1
	})
)

func msgBox(title, text string) {
	t, _ := syscall.UTF16PtrFromString(title)
	m, _ := syscall.UTF16PtrFromString(text)
	user32.NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(m)), uintptr(unsafe.Pointer(t)), 0x40)
}

func openDefault(url string) { exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start() }

// Spielfenster (Titel enthält „Rift City“) in den Vordergrund holen, sobald es da ist.
// Windows erlaubt den Fokuswechsel nur unter Bedingungen; ein kurzer Alt-Tastendruck vorher hilft dabei.
func bringToFront() {
	go func() {
		for i := 0; i < 75; i++ {
			time.Sleep(400 * time.Millisecond)
			foundWnd = 0
			pEnumWindows.Call(enumCB, 0)
			if foundWnd != 0 {
				h := foundWnd
				focusWnd(h)
				time.Sleep(1500 * time.Millisecond)
				focusWnd(h)
				return
			}
		}
	}()
}

func focusWnd(h uintptr) {
	if ic, _, _ := pIsIconic.Call(h); ic != 0 {
		pShowWindow.Call(h, 9) // SW_RESTORE
	}
	pKeybdEvent.Call(0x12, 0, 0, 0) // Alt drücken …
	pKeybdEvent.Call(0x12, 0, 2, 0) // … und loslassen
	pSetForeground.Call(h)
	pBringToTop.Call(h)
}
