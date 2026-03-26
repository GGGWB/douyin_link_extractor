"use client";

import { useState } from "react";

interface DownloadResult {
  fileName: string;
  filePath: string;
  fileSize: string;
}

export default function Home() {
  const [shareText, setShareText] = useState("");
  const [saveDir, setSaveDir] = useState("~/Downloads");
  const [downloadResult, setDownloadResult] = useState<DownloadResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isShuttingDown, setIsShuttingDown] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const handleShutdown = async () => {
    setIsShuttingDown(true);
    try {
      await fetch("/api/shutdown", { method: "POST" });
    } catch {
      setIsShuttingDown(false);
    }
  };

  const handleProcess = async () => {
    if (!shareText.trim()) {
      setError("请输入抖音分享链接");
      return;
    }

    setIsProcessing(true);
    setError("");
    setDownloadResult(null);
    setStatus("解析链接...");

    try {
      // 1. 解析链接
      const parseResponse = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shareText }),
      });

      const parseResult = await parseResponse.json();

      if (!parseResult.success) {
        setError(parseResult.error || "解析失败");
        return;
      }

      setStatus("下载视频...");

      // 2. 下载视频
      const downloadResponse = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          downloadUrl: parseResult.data.downloadUrl,
          title: parseResult.data.title,
          videoId: parseResult.data.videoId,
          saveDir: saveDir.trim() || "~/Downloads",
        }),
      });

      const downloadResult = await downloadResponse.json();

      if (downloadResult.success) {
        setDownloadResult(downloadResult.data);
        setStatus("");
      } else {
        setError(downloadResult.error || "下载失败");
      }
    } catch (err) {
      setError("请求失败，请重试");
    } finally {
      setIsProcessing(false);
      setStatus("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent mb-3">
              抖音视频下载器
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              粘贴抖音分享链接，一键提取并下载无水印视频
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              抖音分享链接
            </label>
            <textarea
              value={shareText}
              onChange={(e) => setShareText(e.target.value)}
              placeholder="粘贴抖音分享内容，例如：5.89 fOK:/ h@o.DH 06/14 玩归玩闹归闹，手机不要乱拍照 # 陈翔六点半 https://v.douyin.com/dN8Bl9RHKak/ 复制此链接，打开Dou音搜索，直接观看视频！"
              className="w-full h-32 px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none resize-none transition-all"
            />

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 mt-4">
              保存目录
            </label>
            <input
              type="text"
              value={saveDir}
              onChange={(e) => setSaveDir(e.target.value)}
              placeholder="~/Downloads"
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              支持绝对路径（如 /Users/xxx/Videos）或相对路径（如 ~/Downloads）
            </p>

            <button
              onClick={handleProcess}
              disabled={isProcessing}
              className="mt-4 w-full py-3 px-6 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold rounded-xl hover:from-pink-600 hover:to-purple-700 focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isProcessing ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {status || "处理中..."}
                </span>
              ) : (
                "解析并下载"
              )}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          {downloadResult && (
            <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-green-800 dark:text-green-300 mb-4 flex items-center gap-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                下载成功
              </h2>
              <div className="space-y-2 text-sm">
                <p className="text-green-700 dark:text-green-400">
                  <span className="font-medium">文件名:</span>{" "}
                  {downloadResult.fileName}
                </p>
                <p className="text-green-700 dark:text-green-400">
                  <span className="font-medium">大小:</span>{" "}
                  {downloadResult.fileSize}
                </p>
                <p className="text-green-700 dark:text-green-400 break-all">
                  <span className="font-medium">保存位置:</span>{" "}
                  {downloadResult.filePath}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-center">
            <button
              onClick={handleShutdown}
              disabled={isShuttingDown}
              className="group flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-400 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 shadow-sm hover:shadow disabled:opacity-50"
            >
              <svg className="w-4 h-4 transition-transform duration-200 group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>{isShuttingDown ? "正在关闭..." : "停止服务"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
