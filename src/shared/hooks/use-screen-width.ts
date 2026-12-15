"use client";

import { useEffect, useState } from "react";

import { useSidebar } from "../ui/sidebar";

const sidebarWidth = 16 * 16; // 16rem

export default function useScreenWidth() {
  const [documentWidth, setDocumentWidth] = useState<number>(0);
  const { isMobile, open, openMobile } = useSidebar();

  useEffect(() => {
    const clientWidth = document.documentElement.clientWidth;

    if (!clientWidth) return;

    if (open && !isMobile && !openMobile) {
      setDocumentWidth(clientWidth - sidebarWidth);
    } else {
      setDocumentWidth(clientWidth);
    }
  }, [isMobile, open, openMobile]);

  return documentWidth;
}