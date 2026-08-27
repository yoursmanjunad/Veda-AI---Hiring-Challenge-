"use client";

import UploadComponent from "./UploadComponent";

export default function UploadDemo() {
  return (
    <div className="rounded-3xl bg-[#EDEDED] p-5">
      <div className="grid grid-cols-2 gap-5">
        <UploadComponent
          label="Upload"
          highlight="Question Paper"
          onFileSelect={(file) => console.log("question paper:", file)}
        />
        <UploadComponent
          label="Upload"
          highlight="Answer Sheet"
          onFileSelect={(file) => console.log("answer sheet:", file)}
        />
      </div>
    </div>
  );
}