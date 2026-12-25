"use client";

import { QRCode } from "@nargold/uikit";

interface Props {
  value: string;
  size?: number;
}

const AppLinkQrcode = ({ value, size }: Props) => {
  return <QRCode value={value} size={size} />;
};

export default AppLinkQrcode;
