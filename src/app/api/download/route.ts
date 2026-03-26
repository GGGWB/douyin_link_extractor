import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs";
import os from "os";

const execAsync = promisify(exec);

const FFMPEG_PATH = "/Applications/Vdown.app/Contents/Resources/ffmpeg";

function resolvePath(dirPath: string): string {
  // 处理 ~ 符号
  if (dirPath.startsWith("~")) {
    return dirPath.replace(/^~/, os.homedir());
  }
  return dirPath;
}

export async function POST(request: NextRequest) {
  try {
    const { downloadUrl, title, videoId, saveDir } = await request.json();

    if (!downloadUrl) {
      return NextResponse.json({ error: "缺少下载链接" }, { status: 400 });
    }

    // 解析保存目录
    const resolvedDir = resolvePath(saveDir || "~/Downloads");
    
    // 确保下载目录存在
    if (!fs.existsSync(resolvedDir)) {
      fs.mkdirSync(resolvedDir, { recursive: true });
    }

    // 清理文件名
    const safeName = (title || videoId || "video").replace(
      /[<>:"/\\|?*]/g,
      "_"
    );
    const outputPath = path.join(resolvedDir, `${safeName}.mp4`);

    // 使用ffmpeg下载视频
    const command = `"${FFMPEG_PATH}" -i "${downloadUrl}" -c copy -y "${outputPath}"`;

    console.log("执行命令:", command);

    await execAsync(command, {
      timeout: 300000, // 5分钟超时
    });

    // 检查文件是否成功创建
    if (fs.existsSync(outputPath)) {
      const stats = fs.statSync(outputPath);
      const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);

      return NextResponse.json({
        success: true,
        data: {
          fileName: `${safeName}.mp4`,
          filePath: outputPath,
          fileSize: `${fileSizeMB} MB`,
        },
      });
    } else {
      return NextResponse.json(
        { error: "视频下载失败" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("下载视频失败:", error);
    const errorMessage =
      error instanceof Error ? error.message : "未知错误";
    return NextResponse.json(
      { error: `下载失败: ${errorMessage}` },
      { status: 500 }
    );
  }
}
