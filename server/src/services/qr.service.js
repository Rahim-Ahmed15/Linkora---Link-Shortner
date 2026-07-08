import QRCode from "qrcode";

const generateQRCode = async (url) => {
    return QRCode.toDataURL(url);
};

export default generateQRCode;