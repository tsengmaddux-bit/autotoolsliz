@echo off
chcp 65001 > nul
echo ========================================
echo     全能小幫手 - 一鍵打包工具
echo ========================================
echo.
echo [*] 正在確認環境設定...
call npm install
echo.
echo [*] 正在打包程式 (請稍候 2-3 分鐘)...
echo [提示] 如果出現 Cannot create symbolic link 錯誤可以忽略，核心檔案仍會生成。
call npm run dist
echo.
echo ========================================
echo [成功] 打包已完成！
echo [路徑] 請至 dist 資料夾內找尋最新生成的 .exe 檔案
echo ========================================
pause
