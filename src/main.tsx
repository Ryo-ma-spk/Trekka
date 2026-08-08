import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

const root = ReactDOM.createRoot(document.getElementById('root')!)

const render = (node: React.ReactNode) =>
  root.render(<React.StrictMode>{node}</React.StrictMode>)

// /study は受験モード。動的 import にしているのは、タスク管理アプリ側が
// 読み込み時に Supabase の環境変数を要求するため（受験モードは不要）
if (window.location.pathname.startsWith('/study')) {
  import('./study/StudyApp').then(({ StudyApp }) => render(<StudyApp />))
} else {
  import('./App').then(({ default: App }) => render(<App />))
}
