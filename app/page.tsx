"use client"
import Image from "next/image";
import { useState, useMemo } from "react";

const AIRDROP_AMOUNTS = [
  { value: 0.1, label: "0.1 SOL", description: "Perfect for testing" },
  { value: 0.5, label: "0.5 SOL", description: "Small transactions" },
  { value: 1, label: "1 SOL", description: "Regular testing" },
  { value: 2, label: "2 SOL", description: "Most popular" },
  { value: 5, label: "5 SOL", description: "Heavy testing" },
];

// Basic base58-ish validation for client-side guidance (not authoritative)
const BASE58_REGEX = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export default function Home() {
  const [wallet, setWallet] = useState("");
  const [selectedAmount, setSelectedAmount] = useState<number>(2);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success?: boolean;
    error?: string;
    signature?: string;
    amount?: number;
    remainingRequests?: number;
  } | null>(null);

  const walletIsValid = useMemo(() => BASE58_REGEX.test(wallet.trim()), [wallet]);
  const showWalletError = wallet.length > 0 && !walletIsValid;

  const handleAirdrop = async () => {
    if (!walletIsValid) {
      setResult({ error: "Please enter a valid Solana wallet address." });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/airdrop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: wallet.trim(), amount: selectedAmount }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e: any) {
      setResult({ error: e.message || "Unknown error" });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white font-sans p-4">
      {/* subtle background blobs hidden on small screens for performance */}
      <div className="hidden sm:block absolute inset-0 overflow-hidden -z-10">
  <div className="absolute -top-56 -right-56 w-96 h-96 bg-gradient-to-r from-[#003826] to-[#00ffa3] rounded-full mix-blend-screen filter blur-3xl opacity-18 animate-blob"></div>
  <div className="absolute -bottom-56 -left-56 w-96 h-96 bg-gradient-to-r from-[#002916] to-[#00c78a] rounded-full mix-blend-screen filter blur-3xl opacity-12 animate-blob animation-delay-2000"></div>
      </div>

  <div className="relative w-full max-w-4xl mx-auto bg-gradient-to-tr from-[#030405]/80 to-[#04100a]/60 backdrop-blur-md rounded-3xl shadow-2xl border border-[#06110a] p-4 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className="flex flex-col justify-between gap-6">
          <div>
            <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-xl mb-4">
              {/* stylized Solana-themed mark (black + green) */}
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="rounded-full">
                <rect x="2" y="12" width="44" height="8" rx="4" fill="url(#g1)" />
                <rect x="2" y="26" width="44" height="8" rx="4" fill="url(#g2)" />
                <defs>
                  <linearGradient id="g1" x1="0" x2="1">
                    <stop offset="0" stopColor="#00432a" />
                    <stop offset="1" stopColor="#00ffa3" />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" x2="1">
                    <stop offset="0" stopColor="#006b3d" />
                    <stop offset="1" stopColor="#00c78a" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight bg-clip-text text-transparent bg-gradient-to-r from-[#00FFA3] to-[#007f4f]">Solana DevFaucet</h2>
          </div>

          <div className="mt-4 text-xs text-gray-400 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Devnet Status: Active
            </div>
            <div>Supported amounts: {AIRDROP_AMOUNTS.map(a => a.label).join(", ")}</div>
            <div>Built for developers — no wallet connection required.</div>
          </div>
        </div>

        {/* Right column - Controls */}
        <div className="flex flex-col gap-6">
          <label className="block text-sm font-semibold text-[#a8f7d0]">Destination Wallet</label>
          <div className="relative">
            <input
              aria-label="Solana wallet address"
              type="text"
              className={`w-full px-5 pr-16 py-3 rounded-3xl bg-[rgba(255,255,255,0.02)] border-2 ${showWalletError ? 'border-red-500/70 shadow-[0_0_20px_rgba(255,0,0,0.12)]' : 'border-[#063726]/60 shadow-[0_8px_30px_rgba(0,127,79,0.06)]'} text-[#e8ffee] placeholder-[#7fd5a8] text-sm sm:text-base focus:outline-none focus:ring-0 focus:shadow-[0_0_24px_rgba(0,255,163,0.12)] transition-all transform hover:-translate-y-0.5`} 
              placeholder="Paste Solana wallet address (e.g. Fp...)"
              value={wallet}
              onChange={e => setWallet(e.target.value)}
              disabled={loading}
            />
            <div aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#00ffa3]/75 text-xs font-semibold bg-black/30 backdrop-blur-sm px-2 py-1 rounded-md hidden xs:inline-flex">
              SOL
            </div>
          </div>
          {showWalletError && <div className="text-xs text-red-400">Looks invalid — check the address and try again.</div>}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-gray-300">Airdrop Amount</label>
              <span className="text-xs text-gray-400">Devnet limits apply</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AIRDROP_AMOUNTS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedAmount(opt.value)}
                  disabled={loading}
                  aria-pressed={selectedAmount === opt.value}
                  className={`relative overflow-hidden p-3 sm:p-4 rounded-xl text-left border transition-all duration-300 ${selectedAmount === opt.value ? 'border-[#00ffa3] bg-gradient-to-tr from-[#002f20]/40 to-[#003826]/24 shadow-[0_10px_30px_rgba(0,255,163,0.12)] scale-[1.02]' : 'border-[#07120f] bg-[#03060a] hover:border-[#0b3a26] hover:shadow-[0_8px_20px_rgba(0,127,79,0.06)]'}`}>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#00ffa3]/6 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="flex items-center gap-3 relative z-10">
                    <div className={`w-3 h-8 rounded-sm`} style={{background: 'linear-gradient(to bottom, #00E1FF, #00FFA3)'}}></div>
                    <div>
                      <div className="text-sm sm:text-base font-bold text-[#dbffe9]">{opt.label}</div>
                      <div className="text-xs text-[#8fd8b3]">{opt.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleAirdrop}
              disabled={loading || !wallet.trim()}
              className="w-full py-3 rounded-3xl bg-gradient-to-r from-[#00ffa3] via-[#00c78a] to-[#007f4f] text-black font-extrabold text-base shadow-[0_18px_40px_rgba(0,255,163,0.12)] hover:scale-105 active:scale-95 transition-transform transform-gpu disabled:opacity-60 disabled:scale-100 relative overflow-hidden"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  Sending...
                </div>
                ) : (
                <>
                  <span className="inline-block mr-2">🚀</span>
                  Airdrop {selectedAmount} SOL — Send to wallet
                  <span className="hidden sm:inline-block absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#00432a]/80">fast</span>
                </>
              )}
            </button>
          </div>

          {result && (
            <div className="mt-2">
              {result.success ? (
                <div className="p-3 rounded-lg bg-green-600/8 border border-green-600/20">
                  <div className="font-semibold text-green-300">Success — {result.amount} SOL sent</div>
                  {result.signature && (
                    <a className="text-xs text-[#00ffa3] underline" href={`https://explorer.solana.com/tx/${result.signature}?cluster=devnet`} target="_blank" rel="noreferrer">View transaction</a>
                  )}
                  {result.remainingRequests !== undefined && <div className="text-xs text-gray-400 mt-1">Remaining requests today: {result.remainingRequests}</div>}
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-red-700/8 border border-red-700/20">
                  <div className="font-semibold text-red-300">{result.error}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        @keyframes blob { 0% { transform: translate(0px,0px) scale(1);} 33% { transform: translate(30px,-50px) scale(1.05);} 66% { transform: translate(-20px,20px) scale(0.95);} 100% { transform: translate(0px,0px) scale(1);} }
        .animate-blob { animation: blob 8s infinite; }
      `}</style>
    </div>
  );
}
