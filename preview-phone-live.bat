@echo off
set "URL=%~1"
if "%URL%"=="" set "URL=https://squipan.github.io/monthly/"

set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME%" goto open_chrome

set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if exist "%CHROME%" goto open_chrome

set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" goto open_edge

set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" goto open_edge

start "" "%URL%"
exit /b 0

:open_chrome
start "" "%CHROME%" --app="%URL%" --window-size=406,880
exit /b 0

:open_edge
start "" "%EDGE%" --app="%URL%" --window-size=406,880
exit /b 0
