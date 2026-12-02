"use client";
import { generateUploadButton, generateUploadDropzone } from "@uploadthing/react";
import type { UploadRouter } from "./router";

export const UploadButton = generateUploadButton<UploadRouter>();
export const UploadDropzone = generateUploadDropzone<UploadRouter>();
