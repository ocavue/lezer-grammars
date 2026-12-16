set allow-duplicate-recipes
set dotenv-load := true
set dotenv-filename := ".env.local"
set export := false
set fallback
set positional-arguments
set shell := ["zsh", "-cu"]
set windows-shell := ["powershell.exe", "-NoLogo", "-Command"]
set tempdir := "/tmp"
set working-directory := 'build'
set unstable

import 'common.just'
import? "optional.just"

mod docs
mod? extra 'extra/mod.just'

alias t := test
alias r := docs::run

export PATH := "./bin:" + env_var('PATH')
unexport SECRET

test:
    echo ok

deps: test docs::run
