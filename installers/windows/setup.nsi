; AX 용어집 Windows 설치 프로그램. 관리자 권한 없이 현재 사용자에게만 설치한다.
Unicode true
!include "MUI2.nsh"
!define APP "AX 용어집"
!define URL "https://youngseo-nekaji.github.io/ax-terms/"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\AXTerms"
Name "${APP}"
OutFile "${OUT}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\AXTerms"
ManifestDPIAware true
SetCompressor /SOLID lzma
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=1042 "ProductName" "${APP}"
VIAddVersionKey /LANG=1042 "FileDescription" "${APP} 설치 프로그램"
VIAddVersionKey /LANG=1042 "FileVersion" "1.0.0"
VIAddVersionKey /LANG=1042 "LegalCopyright" ""
!define MUI_ICON "ax.ico"
!define MUI_UNICON "ax.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "side.bmp"
!define MUI_WELCOMEPAGE_TEXT "AI 용어를 단계별로 익히는 앱을 설치합니다.$\r$\n$\r$\n바탕 화면과 시작 메뉴에 바로 가기를 만들고, Edge 또는 Chrome을 앱 창으로 엽니다. 관리자 권한은 필요하지 않습니다."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "지금 열기"
!define MUI_FINISHPAGE_RUN_FUNCTION Launch
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Korean"
Var EXE

!macro TryPath ROOT NAME
  StrCmp $EXE "" 0 +4
  ReadRegStr $EXE ${ROOT} "Software\Microsoft\Windows\CurrentVersion\App Paths\${NAME}" ""
  IfFileExists "$EXE" +2 0
  StrCpy $EXE ""
!macroend

Function Launch
  ExecShell "open" "$DESKTOP\${APP}.lnk"
FunctionEnd

Section
  StrCpy $EXE ""
  !insertmacro TryPath HKLM "msedge.exe"
  !insertmacro TryPath HKCU "msedge.exe"
  !insertmacro TryPath HKLM "chrome.exe"
  !insertmacro TryPath HKCU "chrome.exe"
  SetOutPath "$INSTDIR"
  File "ax.ico"
  ${If} $EXE != ""
    CreateShortcut "$DESKTOP\${APP}.lnk" "$EXE" "--app=${URL}" "$INSTDIR\ax.ico"
    CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$EXE" "--app=${URL}" "$INSTDIR\ax.ico"
  ${Else}
    ; Edge와 Chrome이 없으면 기본 브라우저로 연다.
    CreateShortcut "$DESKTOP\${APP}.lnk" "$WINDIR\explorer.exe" '"${URL}"' "$INSTDIR\ax.ico"
    CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$WINDIR\explorer.exe" '"${URL}"' "$INSTDIR\ax.ico"
  ${EndIf}
  WriteUninstaller "$INSTDIR\uninstall.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\ax.ico"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\${APP}.lnk"
  Delete "$SMPROGRAMS\${APP}.lnk"
  Delete "$INSTDIR\ax.ico"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
