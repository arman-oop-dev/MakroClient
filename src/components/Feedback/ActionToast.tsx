"use client";

import { useEffect, useRef } from "react";
import toast from "react-hot-toast";

type ActionToastProps = {
  message: string;
  type?: "success" | "error";
  toastId?: string;
  duration?: number;
};

const ActionToast = ({
  message,
  type = "success",
  toastId,
  duration,
}: ActionToastProps) => {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    const options = { id: toastId, duration };

    if (type === "error") {
      toast.error(message, options);
    } else {
      toast.success(message, options);
    }
  }, [duration, message, toastId, type]);

  return null;
};

export default ActionToast;
