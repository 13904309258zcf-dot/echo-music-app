"use client";
import { useState, useRef, useEffect } from "react";
import { createThirdwebClient } from "thirdweb";
import { ConnectButton, ThirdwebProvider, useActiveAccount } from "thirdweb/react";

const client = createThirdwebClient({ clientId: "YOUR_ID" });

// --- 核心内容组件 ---
function EmpireContent() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [balance, setBalance] = useState(0.00);
  const [rewardTime, setRewardTime] = useState<number | null>(null);
  const [hasRewarded, setHasRewarded] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const account = useActiveAccount();

  const songFileName = "dont.mp3"; 

  const startMining = () => {
    if (audioRef.current) {
      const duration = audioRef.current.duration;
      if (duration) {
        // 在歌曲 0% 到 60% 之间生成随机爆金点
        const randomPoint = Math.random() * (duration * 0.6);
        setRewardTime(randomPoint);
      }
      audioRef.current.play().catch(e => console.error("播放失败:", e));
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    const handleTimeUpdate = () => {
      if (audioRef.current && rewardTime && !hasRewarded) {
        if (audioRef.current.currentTime >= rewardTime) {
          setBalance(prev => prev + 5.0);
          setHasRewarded(true);
        }
      }
    };
    const audio = audioRef.current;
    if (audio) {
      audio.addEventListener("timeupdate", handleTimeUpdate);
    }
    return () => audio?.removeEventListener("timeupdate", handleTimeUpdate);
  }, [rewardTime, hasRewarded]);

  const handleWithdraw = () => {
    if (!account) { alert("❌ 请先连接钱包"); return; }
    setIsWithdrawing(true);
    setTimeout(() => {
      alert(`✅ 提现成功！已发送至：${account.address.slice(0,6)}...`);
      setBalance(0);
      setIsWithdrawing(false);
    }, 1500);
  };

  return (
    <main style={{ backgroundColor: '#000', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: 'monospace' }}>
      
      <audio ref={audioRef} src={`/${songFileName}`} onEnded={() => setIsPlaying(false)} />

      {/* 标题 */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '4rem', fontWeight: '900', letterSpacing: '-2px', margin: 0, color: isPlaying ? '#3b82f6' : '#fff' }}>ECHORURA</h1>
        <p style={{ color: '#444', fontSize: '12px', letterSpacing: '4px' }}>RESONANCE NODE</p>
      </div>

      {/* 控制面板 */}
      <div style={{ 
        backgroundColor: '#0a0a0a', 
        padding: '40px', 
        borderRadius: '40px', 
        border: '1px solid #222', 
        width: '340px', 
        textAlign: 'center',
        boxShadow: isPlaying ? '0 0 40px rgba(59, 130, 246, 0.1)' : 'none'
      }}>
        
        <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'center' }}>
          <ConnectButton client={client} />
        </div>

        <div style={{ background: '#111', padding: '25px', borderRadius: '24px', marginBottom: '25px', border: '1px solid #333' }}>
          <p style={{ fontSize: '10px', color: '#555', marginBottom: '5px' }}>EARNINGS</p>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: 0, color: hasRewarded ? '#4ade80' : '#fff' }}>
            {balance.toFixed(2)}
          </p>
          
          {balance > 0 && (
            <button onClick={handleWithdraw} style={{ marginTop: '10px', background: '#4ade80', border: 'none', color: '#000', padding: '5px 15px', borderRadius: '10px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>
              {isWithdrawing ? "SENDING..." : "WITHDRAW"}
            </button>
          )}
        </div>

        <button 
          onClick={() => isPlaying ? (audioRef.current?.pause(), setIsPlaying(false)) : startMining()}
          style={{ 
            width: '100%', 
            padding: '20px', 
            borderRadius: '20px', 
            backgroundColor: isPlaying ? 'transparent' : '#fff', 
            color: isPlaying ? '#ef4444' : '#000', 
            border: isPlaying ? '2px solid #ef4444' : 'none',
            fontSize: '1.1rem', 
            fontWeight: '900', 
            cursor: 'pointer'
          }}
        >
          {isPlaying ? "STOP NODE" : "START MINING"}
        </button>

        <p style={{ fontSize: '11px', color: '#333', marginTop: '20px' }}>
           TRACK: {songFileName}
        </p>
      </div>
    </main>
  );
}

// --- 入口组件 ---
export default function Home() {
  return (
    <ThirdwebProvider>
      <EmpireContent />
    </ThirdwebProvider>
  );
}