"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { STORAGE_SCORES, STORAGE_SONGS, loadJson } from "@/lib/storage";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function Home() {
  const [view, setView] = useState("home");
  const [scoreEntries, setScoreEntries] = useState([]);
  const [songEntries, setSongEntries] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  const [scoreSong, setScoreSong] = useState("");
  const [scoreValue, setScoreValue] = useState("");
  const [songName, setSongName] = useState("");
  const [songKey, setSongKey] = useState("");

  useEffect(() => {
    setScoreEntries(loadJson(STORAGE_SCORES, []));
    setSongEntries(loadJson(STORAGE_SONGS, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_SCORES, JSON.stringify(scoreEntries));
  }, [scoreEntries, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_SONGS, JSON.stringify(songEntries));
  }, [songEntries, hydrated]);

  const pastScoresRows = useMemo(() => {
    const order = [];
    const bySong = new Map();
    for (const row of scoreEntries) {
      const name = row.songName.trim();
      if (!name) continue;
      if (!bySong.has(name)) {
        bySong.set(name, []);
        order.push(name);
      }
      bySong.get(name).push({ id: row.id, score: row.score });
    }
    return order.map((name) => ({
      songName: name,
      entries: bySong.get(name),
    }));
  }, [scoreEntries]);

  const overallBest = useMemo(() => {
    if (scoreEntries.length === 0) return null;
    let best = null;
    for (const e of scoreEntries) {
      if (best === null || e.score > best.score) {
        best = { songName: e.songName, score: e.score };
      }
    }
    return best;
  }, [scoreEntries]);

  const addScore = useCallback(() => {
    const name = scoreSong.trim();
    const n = Number(scoreValue);
    if (!name || Number.isNaN(n)) return;
    setScoreEntries((prev) => [
      ...prev,
      { id: newId(), songName: name, score: n },
    ]);
    setScoreSong("");
    setScoreValue("");
  }, [scoreSong, scoreValue]);

  const addSong = useCallback(() => {
    const name = songName.trim();
    const key = songKey.trim();
    if (!name || !key) return;
    setSongEntries((prev) => [
      ...prev,
      { id: newId(), songName: name, key },
    ]);
    setSongName("");
    setSongKey("");
  }, [songName, songKey]);

  const removeScoreEntry = useCallback((id) => {
    setScoreEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const removeSongEntry = useCallback((id) => {
    setSongEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const goHome = () => setView("home");

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 pb-16 pt-6 sm:px-6">
      {view === "home" && (
        <section className="flex flex-1 flex-col rounded-3xl bg-gradient-to-b from-sky-200 via-cyan-100 to-sky-50 px-6 py-12 shadow-lg shadow-sky-200/60 sm:px-10 sm:py-16">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-sm font-medium tracking-wide text-sky-700">
              マイカラオケノート
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-sky-950 sm:text-5xl">
              点数と歌える曲を、
              <br className="hidden sm:block" />
              さわやかに残そう
            </h1>
            <p className="mt-4 text-base leading-relaxed text-sky-900/80">
              採点の履歴・歌リスト・過去最高をひとまとめ。水色のシンプル画面で気軽に記録できます。
            </p>
          </div>

          {overallBest && (
            <div className="mx-auto mt-10 w-full max-w-lg rounded-2xl border border-sky-200/80 bg-white/70 px-5 py-4 text-center shadow-sm backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                過去最高得点
              </p>
              <p className="mt-1 text-2xl font-bold text-cyan-700 sm:text-3xl">
                {overallBest.score}
                <span className="ml-2 text-base font-semibold text-slate-600">
                  点
                </span>
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {overallBest.songName}
              </p>
            </div>
          )}

          <div className="mx-auto mt-10 grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setView("add")}
              className="rounded-2xl bg-white/90 px-5 py-4 text-left font-semibold text-sky-900 shadow-md ring-1 ring-sky-100 transition hover:bg-white hover:shadow-lg"
            >
              <span className="block text-lg">曲の追加</span>
              <span className="mt-1 block text-sm font-normal text-slate-600">
                曲名とキーを登録
              </span>
            </button>
            <button
              type="button"
              onClick={() => setView("record")}
              className="rounded-2xl bg-white/90 px-5 py-4 text-left font-semibold text-sky-900 shadow-md ring-1 ring-sky-100 transition hover:bg-white hover:shadow-lg"
            >
              <span className="block text-lg">採点記録</span>
              <span className="mt-1 block text-sm font-normal text-slate-600">
                曲名と点数を入力
              </span>
            </button>
            <button
              type="button"
              onClick={() => setView("past")}
              className="rounded-2xl bg-white/90 px-5 py-4 text-left font-semibold text-sky-900 shadow-md ring-1 ring-sky-100 transition hover:bg-white hover:shadow-lg"
            >
              <span className="block text-lg">過去の得点</span>
              <span className="mt-1 block text-sm font-normal text-slate-600">
                曲ごとの点数一覧
              </span>
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className="rounded-2xl bg-white/90 px-5 py-4 text-left font-semibold text-sky-900 shadow-md ring-1 ring-sky-100 transition hover:bg-white hover:shadow-lg"
            >
              <span className="block text-lg">歌リスト</span>
              <span className="mt-1 block text-sm font-normal text-slate-600">
                登録した曲とキー
              </span>
            </button>
          </div>
        </section>
      )}

      {view !== "home" && (
        <div className="mt-2 flex flex-1 flex-col">
          <header className="mb-6 flex items-center gap-3">
            <button
              type="button"
              onClick={goHome}
              className="rounded-full bg-sky-200 px-4 py-2 text-sm font-semibold text-sky-950 transition hover:bg-sky-300"
            >
              トップへ
            </button>
            <h2 className="text-xl font-bold text-sky-950">
              {view === "record" && "採点記録"}
              {view === "add" && "曲の追加"}
              {view === "past" && "過去の得点"}
              {view === "list" && "歌リスト"}
            </h2>
          </header>

          {view === "record" && (
            <section className="rounded-2xl border border-sky-100 bg-white/90 p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex-1 text-sm font-medium text-slate-700">
                  曲名
                  <input
                    value={scoreSong}
                    onChange={(e) => setScoreSong(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-sky-200 bg-sky-50/50 px-3 py-2 outline-none ring-sky-300 focus:ring-2"
                    placeholder="例：残酷な天使のテーゼ"
                  />
                </label>
                <label className="w-full text-sm font-medium text-slate-700 sm:w-32">
                  点数
                  <input
                    type="number"
                    inputMode="numeric"
                    value={scoreValue}
                    onChange={(e) => setScoreValue(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-sky-200 bg-sky-50/50 px-3 py-2 outline-none ring-sky-300 focus:ring-2"
                    placeholder="95"
                  />
                </label>
                <button
                  type="button"
                  onClick={addScore}
                  className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-cyan-600"
                >
                  追加
                </button>
              </div>
              <p className="mt-4 text-xs text-slate-500">
                入力した順に、横並びの「曲名_点数」が縦に並びます。
              </p>
              <ul className="mt-4 space-y-2">
                {scoreEntries.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-sky-50 px-3 py-2 text-sky-950"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="font-medium">{row.songName}</span>
                      <span className="text-slate-400">_</span>
                      <span className="font-semibold text-cyan-700">{row.score}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeScoreEntry(row.id)}
                      className="shrink-0 rounded-lg border border-sky-300 bg-white px-2.5 py-1 text-xs font-semibold text-sky-800 shadow-sm hover:bg-sky-100"
                    >
                      削除
                    </button>
                  </li>
                ))}
              </ul>
              {scoreEntries.length === 0 && (
                <p className="mt-6 text-center text-sm text-slate-500">
                  まだ記録がありません。
                </p>
              )}
            </section>
          )}

          {view === "add" && (
            <section className="rounded-2xl border border-sky-100 bg-white/90 p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex-1 text-sm font-medium text-slate-700">
                  曲名
                  <input
                    value={songName}
                    onChange={(e) => setSongName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-sky-200 bg-sky-50/50 px-3 py-2 outline-none ring-sky-300 focus:ring-2"
                    placeholder="曲名を入力"
                  />
                </label>
                <label className="flex-1 text-sm font-medium text-slate-700 sm:max-w-xs">
                  曲のキー
                  <input
                    value={songKey}
                    onChange={(e) => setSongKey(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-sky-200 bg-sky-50/50 px-3 py-2 outline-none ring-sky-300 focus:ring-2"
                    placeholder="例：原曲キー、+1 など"
                  />
                </label>
                <button
                  type="button"
                  onClick={addSong}
                  className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-sky-600"
                >
                  追加
                </button>
              </div>
              <p className="mt-4 text-xs text-slate-500">
                採点記録とは別のリストに、入力順で表示されます。
              </p>
              <ul className="mt-4 space-y-2">
                {songEntries.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-cyan-50 px-3 py-2 text-sky-950"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="font-medium">{row.songName}</span>
                      <span className="text-slate-400">_</span>
                      <span className="font-semibold text-sky-800">{row.key}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSongEntry(row.id)}
                      className="shrink-0 rounded-lg border border-cyan-300 bg-white px-2.5 py-1 text-xs font-semibold text-cyan-900 shadow-sm hover:bg-cyan-100"
                    >
                      削除
                    </button>
                  </li>
                ))}
              </ul>
              {songEntries.length === 0 && (
                <p className="mt-6 text-center text-sm text-slate-500">
                  まだ曲が登録されていません。
                </p>
              )}
            </section>
          )}

          {view === "past" && (
            <section className="rounded-2xl border border-sky-100 bg-white/90 p-5 shadow-sm">
              <p className="text-sm text-slate-600">
                採点記録の内容を、曲ごとにまとめて表示します。同じ曲名の点数は、はじめの点数の横に続けて並びます。
              </p>
              <ul className="mt-4 space-y-3">
                {pastScoresRows.map((row) => (
                  <li
                    key={row.songName}
                    className="rounded-xl bg-sky-50 px-3 py-3"
                  >
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
                      <span className="font-semibold text-sky-950">
                        {row.songName}
                      </span>
                      <span className="text-slate-400">_</span>
                      {row.entries.map((e, i) => (
                        <span
                          key={e.id}
                          className={`inline-flex items-center gap-1.5 ${
                            i > 0 ? "ml-1" : ""
                          }`}
                        >
                          <span
                            className={
                              i === 0
                                ? "text-base font-bold text-cyan-700"
                                : "text-base font-bold text-cyan-600"
                            }
                          >
                            {e.score}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeScoreEntry(e.id)}
                            className="rounded-md border border-sky-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-sky-800 hover:bg-sky-100"
                          >
                            削除
                          </button>
                        </span>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
              {pastScoresRows.length === 0 && (
                <p className="mt-6 text-center text-sm text-slate-500">
                  採点記録がまだありません。
                </p>
              )}
            </section>
          )}

          {view === "list" && (
            <section className="rounded-2xl border border-sky-100 bg-white/90 p-5 shadow-sm">
              <p className="text-sm text-slate-600">
                「曲の追加」で登録した曲名とキーの一覧です。
              </p>
              <ul className="mt-4 space-y-2">
                {songEntries.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-cyan-50 px-3 py-2"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="font-medium text-sky-950">{row.songName}</span>
                      <span className="text-slate-400">_</span>
                      <span className="font-semibold text-sky-800">{row.key}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSongEntry(row.id)}
                      className="shrink-0 rounded-lg border border-cyan-300 bg-white px-2.5 py-1 text-xs font-semibold text-cyan-900 shadow-sm hover:bg-cyan-100"
                    >
                      削除
                    </button>
                  </li>
                ))}
              </ul>
              {songEntries.length === 0 && (
                <p className="mt-6 text-center text-sm text-slate-500">
                  歌リストは空です。トップから「曲の追加」で登録してください。
                </p>
              )}
            </section>
          )}
        </div>
      )}
    </main>
  );
}
