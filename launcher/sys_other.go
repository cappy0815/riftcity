//go:build !windows

package main

import (
	"fmt"
	"os/exec"
)

func msgBox(title, text string) { fmt.Println(title + ": " + text) }

func openDefault(url string) { exec.Command("xdg-open", url).Start() }

func bringToFront() {}
