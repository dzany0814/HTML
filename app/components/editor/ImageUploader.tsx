"use client";

import { Upload, message } from "antd";
import type { UploadProps } from "antd";
import { InboxOutlined } from "@ant-design/icons";

interface MediaAsset {
  id: string;
  url: string;
  alt?: string;
}

export function ImageUploader({ onUploaded }: { onUploaded: (asset: MediaAsset) => void }) {
  const props: UploadProps = {
    name: "file",
    multiple: false,
    action: "/api/admin/media/upload",
    accept: "image/*",
    showUploadList: false,
    onChange(info) {
      if (info.file.status === "done") {
        const asset = (info.file.response as { asset?: MediaAsset })?.asset;
        if (!asset) return message.error("上传响应异常");
        onUploaded(asset);
        message.success("上传成功");
      } else if (info.file.status === "error") {
        message.error("上传失败");
      }
    },
  };

  return (
    <Upload.Dragger {...props} style={{ padding: 12 }}>
      <p className="ant-upload-drag-icon"><InboxOutlined /></p>
      <p className="ant-upload-text">拖拽图片到这里，或点击上传</p>
      <p className="ant-upload-hint">上传后可用于封面/正文图片/OG图</p>
    </Upload.Dragger>
  );
}

