"use client";

import { useEffect, useRef, useState } from "react";
import { KARA_STAGES, KaraStage } from "@/types";
import { ポイントを取得 } from "@/lib/localStorage";

// ============================================================
// キャラクター育成コンポーネント
// ポイント累計に応じて7段階で成長
// ============================================================

function getStage(points: number): KaraStage {
  let current = KARA_STAGES[0];
  for (const stage of KARA_STAGES) {
    if (points >= stage.minPoints) {
      current = stage;
    }
  }
  return current;
}

function getNextStage(points: number): KaraStage | null {
  for (let i = 0; i < KARA_STAGES.length; i++) {
    if (points < KARA_STAGES[i].minPoints) {
      return KARA_STAGES[i];
    }
  }
  return null; // 最大ステージ
}

function getProgressPct(points: number, current: KaraStage, next: KaraStage | null): number {
  if (!next) return 100;
  const range = next.minPoints - current.minPoints;
  const progress = points - current.minPoints;
  return Math.min(100, Math.round((progress / range) * 100));
}

// CSS キーフレームアニメーション定義
const ANIMATION_STYLES = `
@keyframes kara-breathe {
  0%, 100% { transform: scale(1.0); }
  50%       { transform: scale(1.05); }
}
@keyframes kara-hover-bounce {
  0%, 100% { transform: scale(1.0) translateY(0); }
  40%       { transform: scale(1.12) translateY(-4px); }
  70%       { transform: scale(1.06) translateY(-2px); }
}
@keyframes kara-stageup-emoji {
  0%   { transform: scale(0);   opacity: 0; }
  50%  { transform: scale(1.6); opacity: 1; }
  80%  { transform: scale(0.9); opacity: 1; }
  100% { transform: scale(1.2); opacity: 1; }
}
@keyframes kara-stageup-text {
  0%   { transform: translateY(16px) rotate(-4deg); opacity: 0; }
  30%  { transform: translateY(-6px) rotate(3deg);  opacity: 1; }
  60%  { transform: translateY(3px) rotate(-2deg);  opacity: 1; }
  100% { transform: translateY(0) rotate(0deg);     opacity: 1; }
}
@keyframes kara-stageup-shake {
  0%, 100% { transform: rotate(0deg); }
  20%       { transform: rotate(-8deg) scale(1.1); }
  40%       { transform: rotate(8deg) scale(1.1); }
  60%       { transform: rotate(-5deg) scale(1.05); }
  80%       { transform: rotate(5deg) scale(1.05); }
}
@keyframes kara-overlay-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes kara-overlay-out {
  from { opacity: 1; }
  to   { opacity: 0; }
}
@keyframes kara-confetti-1 {
  0%   { transform: translateY(0) rotate(0deg);   opacity: 1; }
  100% { transform: translateY(60px) rotate(360deg); opacity: 0; }
}
@keyframes kara-confetti-2 {
  0%   { transform: translateY(0) rotate(0deg) translateX(0);   opacity: 1; }
  100% { transform: translateY(50px) rotate(-270deg) translateX(30px); opacity: 0; }
}
@keyframes kara-confetti-3 {
  0%   { transform: translateY(0) rotate(0deg) translateX(0);   opacity: 1; }
  100% { transform: translateY(55px) rotate(180deg) translateX(-25px); opacity: 0; }
}
`;

export default function KaraGrowth() {
  const [points, setPoints] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationEmoji, setCelebrationEmoji] = useState("");
  const [celebrationName, setCelebrationName] = useState("");
  const [fadingOut, setFadingOut] = useState(false);

  // 前回のステージを useRef で追跡（SSR セーフ）
  const prevStageRef = useRef<number>(-1);
  const initialized = useRef(false);

  useEffect(() => {
    const pts = ポイントを取得();
    setPoints(pts);

    const currentStage = getStage(pts);
    // 初回ロード時は前回ステージを記録するだけ（祝福しない）
    prevStageRef.current = KARA_STAGES.indexOf(currentStage);
    initialized.current = true;
  }, []);

  const stage = getStage(points);
  const nextStage = getNextStage(points);
  const progressPct = getProgressPct(points, stage, nextStage);
  const currentStageIndex = KARA_STAGES.indexOf(stage);

  // ステージアップ検知
  useEffect(() => {
    if (!initialized.current) return;
    if (prevStageRef.current < 0) return; // 初期化前

    const prev = prevStageRef.current;
    if (currentStageIndex > prev) {
      // ステージアップ！
      setCelebrationEmoji(stage.emoji);
      setCelebrationName(stage.namae);
      setShowCelebration(true);
      setFadingOut(false);

      // 1.6秒後にフェードアウト開始、2秒後に非表示
      const fadeTimer = setTimeout(() => setFadingOut(true), 1600);
      const hideTimer = setTimeout(() => {
        setShowCelebration(false);
        setFadingOut(false);
      }, 2000);

      prevStageRef.current = currentStageIndex;
      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
      };
    }
    prevStageRef.current = currentStageIndex;
  }, [currentStageIndex, stage.emoji, stage.namae]);

  return (
    <>
      {/* CSS アニメーション定義 */}
      <style dangerouslySetInnerHTML={{ __html: ANIMATION_STYLES }} />

      {/* ステージアップ祝福オーバーレイ */}
      {showCelebration && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0, 0, 0, 0.55)",
            animation: fadingOut
              ? "kara-overlay-out 0.4s ease forwards"
              : "kara-overlay-in 0.3s ease forwards",
            pointerEvents: "none",
          }}
        >
          {/* 紙吹雪エフェクト */}
          <div style={{ position: "absolute", top: "30%", left: "35%", fontSize: "1.6rem",
            animation: "kara-confetti-1 0.8s ease-out 0.1s both" }}>🎊</div>
          <div style={{ position: "absolute", top: "28%", right: "30%", fontSize: "1.4rem",
            animation: "kara-confetti-2 0.9s ease-out 0.2s both" }}>⭐</div>
          <div style={{ position: "absolute", top: "32%", left: "25%", fontSize: "1.3rem",
            animation: "kara-confetti-3 0.85s ease-out 0.15s both" }}>✨</div>
          <div style={{ position: "absolute", top: "26%", right: "22%", fontSize: "1.5rem",
            animation: "kara-confetti-1 0.9s ease-out 0.25s both" }}>🌟</div>

          {/* NeoPop カード */}
          <div
            style={{
              backgroundColor: "#FFD600",
              border: "4px solid #000",
              boxShadow: "6px 6px 0px #000",
              borderRadius: "16px",
              padding: "2rem 2.5rem",
              textAlign: "center",
              maxWidth: "80vw",
            }}
          >
            {/* 大きな絵文字バースト */}
            <div
              style={{
                fontSize: "5rem",
                lineHeight: 1,
                animation: "kara-stageup-emoji 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards",
                marginBottom: "0.5rem",
              }}
            >
              {celebrationEmoji}
            </div>

            {/* しんかした！テキスト */}
            <div
              style={{
                fontSize: "1.6rem",
                fontWeight: "900",
                color: "#000",
                animation: "kara-stageup-text 0.5s ease 0.2s both",
                letterSpacing: "0.05em",
                marginBottom: "0.25rem",
              }}
            >
              🎉 しんかした！
            </div>

            {/* ステージ名 */}
            <div
              style={{
                fontSize: "1.1rem",
                fontWeight: "700",
                color: "#000",
                animation: "kara-stageup-shake 0.6s ease 0.4s both",
              }}
            >
              {celebrationName} になったよ！
            </div>
          </div>
        </div>
      )}

      {/* メインコンポーネント */}
      <div className="flex items-center gap-3">
        {/* キャラクター絵文字 — アイドルブリージングアニメーション */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            fontSize: "2.5rem",
            lineHeight: 1,
            cursor: "default",
            animation: isHovered
              ? "kara-hover-bounce 0.5s ease"
              : "kara-breathe 2s ease-in-out infinite",
          }}
          role="img"
          aria-label={`キャラクター: ${stage.namae}`}
        >
          {stage.emoji}
        </div>

        {/* 情報 */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-0.5">
            <span className="text-xs font-bold text-gray-700">{stage.namae}</span>
            <span className="text-xs font-bold tabular-nums text-gray-500">
              {points.toLocaleString()}pt
            </span>
          </div>

          {/* NeoPop スタイル プログレスバー */}
          <div
            style={{
              width: "100%",
              height: "12px",
              backgroundColor: "#fff",
              border: "2px solid #000",
              boxShadow: "2px 2px 0px #000",
              borderRadius: "4px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${progressPct}%`,
                backgroundColor: "#FFD600",
                transition: "width 0.7s ease",
                borderRadius: "2px",
              }}
            />
          </div>

          {/* 次のステージ表示 */}
          {nextStage ? (
            <p className="text-xs text-gray-500 mt-0.5">
              つぎ: {nextStage.emoji} {nextStage.namae}まであと{" "}
              <span className="font-bold tabular-nums">
                {(nextStage.minPoints - points).toLocaleString()}pt
              </span>
            </p>
          ) : (
            <p className="text-xs font-bold mt-0.5" style={{ color: "#FFD700" }}>
              ✨ さいこうの ステージ！
            </p>
          )}
        </div>
      </div>
    </>
  );
}
