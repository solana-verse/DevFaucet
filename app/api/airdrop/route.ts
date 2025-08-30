import { NextResponse } from "next/server";
import {
  Connection,
  clusterApiUrl,
  PublicKey,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";

// Rate limiting storage (in production, use Redis or database)
const rateLimitMap = new Map<string, { count: number; lastRequest: number }>();
const RATE_LIMIT_WINDOW = 24 * 60 * 60 * 1000; // 24 hours
const MAX_REQUESTS_PER_DAY = 1;
const MAX_SOL_PER_DAY = 10;

// Valid airdrop amounts (in SOL)
const VALID_AMOUNTS = [0.1, 0.5, 1, 2, 5];

export async function POST(request: Request) {
  const { wallet, amount } = await request.json();

  if (!wallet || typeof wallet !== "string") {
    return NextResponse.json(
      { error: "Invalid wallet address." },
      { status: 400 }
    );
  }

  if (!amount || !VALID_AMOUNTS.includes(amount)) {
    return NextResponse.json(
      {
        error: `Invalid amount. Must be one of: ${VALID_AMOUNTS.join(
          ", "
        )} SOL`,
      },
      { status: 400 }
    );
  }

  // Rate limiting check
  const now = Date.now();
  const rateLimitKey = wallet;
  const userLimit = rateLimitMap.get(rateLimitKey);

  if (userLimit) {
    if (now - userLimit.lastRequest < RATE_LIMIT_WINDOW) {
      if (userLimit.count >= MAX_REQUESTS_PER_DAY) {
        return NextResponse.json(
          {
            error: `Rate limit exceeded. Maximum ${MAX_REQUESTS_PER_DAY} airdrops per 24 hours.`,
          },
          { status: 429 }
        );
      }
    } else {
      // Reset counter after 24 hours
      rateLimitMap.set(rateLimitKey, { count: 0, lastRequest: now });
    }
  } else {
    rateLimitMap.set(rateLimitKey, { count: 0, lastRequest: now });
  }

  try {
    const pubkey = new PublicKey(wallet);
    const connection = new Connection(clusterApiUrl("devnet"), "confirmed");

    // Check current balance
    const balance = await connection.getBalance(pubkey);
    const currentSol = balance / LAMPORTS_PER_SOL;

    if (currentSol > 50) {
      return NextResponse.json(
        {
          error:
            "Wallet already has sufficient SOL (>50). Please use existing funds or try with a different wallet.",
        },
        { status: 400 }
      );
    }

    const lamports = amount * LAMPORTS_PER_SOL;
    const signature = await connection.requestAirdrop(pubkey, lamports);
    await connection.confirmTransaction(signature, "confirmed");

    // Update rate limit
    const currentLimit = rateLimitMap.get(rateLimitKey)!;
    rateLimitMap.set(rateLimitKey, {
      count: currentLimit.count + 1,
      lastRequest: now,
    });

    return NextResponse.json({
      success: true,
      signature,
      amount,
      remainingRequests: MAX_REQUESTS_PER_DAY - (currentLimit.count + 1),
    });
  } catch (error: any) {
    let errorMessage = error.message;

    // Handle specific Solana errors
    if (error.message.includes("airdrop")) {
      errorMessage =
        "Airdrop failed. Devnet might be congested. Please try again in a few moments.";
    } else if (error.message.includes("Invalid public key")) {
      errorMessage =
        "Invalid wallet address format. Please check and try again.";
    } else if (error.message.includes("rate")) {
      errorMessage =
        "Rate limit exceeded. Please wait before requesting another airdrop.";
    }

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
