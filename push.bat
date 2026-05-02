@echo off
cd /d "C:\Users\Masat\OneDrive\デスクトップ\ouen-note"

rem ロックファイルを削除
if exist ".git\config.lock" del /f ".git\config.lock"
if exist ".git\index.lock" del /f ".git\index.lock"

rem .gitが壊れていたら削除して再init
if exist ".git\config" (
  git config --list >nul 2>&1
  if errorlevel 1 (
    rmdir /s /q .git
  )
)

git init
git config user.email "kousuke0711koharu@gmail.com"
git config user.name "hayasin2004"
git remote remove origin 2>nul
git remote add origin https://hayasin2004:<YOUR_GITHUB_PAT>@github.com/hayasin2004/education-money-app.git
git add .
git commit -m "feat: おうえんノート MVP + チューニング完了" 2>nul || git commit --allow-empty -m "feat: おうえんノート MVP + チューニング完了"
git branch -M main
git push -u origin main --force
echo.
echo 完了しました！
pause
