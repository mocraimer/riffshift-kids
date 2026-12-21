@echo off
rem Starts the game full screen in Chrome, or in Edge without Chrome.
rem The browser keeps the game's settings in the "settings" folder beside this file.
title RIFFSHIFT for kids
setlocal
if not exist "%~dp0index.html" goto nobuild
set "BROWSER="
for %%B in (
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
) do if not defined BROWSER if exist %%B set "BROWSER=%%~B"
if not defined BROWSER goto nobrowser
set "PAGE=%~dp0index.html"
set "PAGE=%PAGE:\=/%"
start "" "%BROWSER%" --app="file:///%PAGE%" --start-fullscreen --user-data-dir="%~dp0settings" --autoplay-policy=no-user-gesture-required --no-first-run --no-default-browser-check %*
exit /b 0

:nobuild
echo.
echo The game is not here yet: index.html is missing beside this file.
echo Build it first. The steps are in README.md.
echo.
pause
exit /b 1

:nobrowser
echo.
echo The game needs Google Chrome or Microsoft Edge. Neither was found.
echo Install one of them, then start this file again.
echo.
pause
exit /b 1
