//go:build windows

package main

import (
	"os/exec"
	"syscall"
	"unsafe"
)

func msgBox(title, text string) {
	t, _ := syscall.UTF16PtrFromString(title)
	m, _ := syscall.UTF16PtrFromString(text)
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(m)), uintptr(unsafe.Pointer(t)), 0x40)
}

func openDefault(url string) { exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start() }
