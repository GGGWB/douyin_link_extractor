import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

const USER_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) EdgiOS/121.0.2277.107 Version/17.0 Mobile/15E148 Safari/604.1";

export async function POST(request: NextRequest) {
  try {
    const { shareText } = await request.json();

    if (!shareText) {
      return NextResponse.json(
        { error: "请输入分享链接" },
        { status: 400 }
      );
    }

    // 1. 提取URL
    const urlRegex =
      /http[s]?:\/\/(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*(),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+/g;
    const urls = shareText.match(urlRegex);

    if (!urls || urls.length === 0) {
      return NextResponse.json(
        { error: "未找到有效的分享链接" },
        { status: 400 }
      );
    }

    const shareUrl = urls[0];

    // 2. 获取重定向后的真实URL
    const shareResponse = await axios.get(shareUrl, {
      headers: { "User-Agent": USER_AGENT },
      maxRedirects: 5,
      timeout: 10000,
    });

    // 尝试多种方式获取重定向后的URL
    let finalUrl = shareUrl;
    if (shareResponse.request?.res?.responseUrl) {
      finalUrl = shareResponse.request.res.responseUrl;
    } else if (shareResponse.request?._redirectable?._options?.href) {
      finalUrl = shareResponse.request._redirectable._options.href;
    } else if (shareResponse.config?.url) {
      finalUrl = shareResponse.config.url;
    }

    console.log("最终URL:", finalUrl);

    // 从URL中提取视频ID
    const urlPath = finalUrl.split("?")[0];
    const videoIdMatch = urlPath.match(/\/video\/(\d+)/);
    const videoId = videoIdMatch ? videoIdMatch[1] : urlPath.split("/").pop();

    if (!videoId) {
      return NextResponse.json(
        { error: "无法提取视频ID" },
        { status: 400 }
      );
    }

    // 3. 获取视频页面内容
    const pageUrl = `https://www.iesdouyin.com/share/video/${videoId}`;
    const pageResponse = await axios.get(pageUrl, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Accept-Encoding": "gzip, deflate, br",
        "DNT": "1",
        Connection: "keep-alive",
        "Upgrade-Insecure-Requests": "1",
      },
      timeout: 15000,
    });

    const htmlContent = pageResponse.data;

    // 4. 解析视频信息
    const pattern = /window\._ROUTER_DATA\s*=\s*(.*?)<\/script>/s;
    const match = htmlContent.match(pattern);

    if (!match || !match[1]) {
      return NextResponse.json(
        { error: "从HTML中解析视频信息失败" },
        { status: 400 }
      );
    }

    const jsonData = JSON.parse(match[1].trim());
    const VIDEO_ID_PAGE_KEY = "video_(id)/page";
    const NOTE_ID_PAGE_KEY = "note_(id)/page";

    let originalVideoInfo;
    if (jsonData.loaderData?.[VIDEO_ID_PAGE_KEY]) {
      originalVideoInfo = jsonData.loaderData[VIDEO_ID_PAGE_KEY].videoInfoRes;
    } else if (jsonData.loaderData?.[NOTE_ID_PAGE_KEY]) {
      originalVideoInfo = jsonData.loaderData[NOTE_ID_PAGE_KEY].videoInfoRes;
    } else {
      return NextResponse.json(
        { error: "无法从JSON中解析视频信息" },
        { status: 400 }
      );
    }

    const data = originalVideoInfo.item_list[0];
    const videoUrl = data.video.play_addr.url_list[0].replace("playwm", "play");
    const desc = data.desc?.trim() || `douyin_${videoId}`;
    const title = desc.replace(/[<>:"/\\|?*]/g, "_");

    return NextResponse.json({
      success: true,
      data: {
        videoId,
        title,
        downloadUrl: videoUrl,
        desc,
      },
    });
  } catch (error) {
    console.error("解析抖音链接失败:", error);
    const errorMessage =
      error instanceof Error ? error.message : "未知错误";
    return NextResponse.json(
      { error: `解析失败: ${errorMessage}` },
      { status: 500 }
    );
  }
}
