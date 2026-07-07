// Vercel Serverless Function (Node.js) - proxy để tránh lỗi CORS khi web gọi thẳng apidmdc.mof.gov.vn
// Route mặc định: /api/search

const ALLOWED_ENDPOINTS = {
    QHNS: "don-vi-sdns",
    DA: "du-an-dau-tu",
    KBNN: "ma-kho-bac-nn",
    DBHC: "dia-ban-hanh-chinh",
    TKTN: "tai-khoan-tu-nhien",
    NDKT: "ma-muc-tieu-muc",
    NganhKT: "ma-loai-khoan",
    Chuong: "ma-chuong",
    CTMT: "ma-chuong-trinh-muc-tieu-va-du-an-quoc-gia",
    Nguon: "ma-so-nguon-ngan-sach-nha-nuoc",
    TCNS: "ma-to-chuc-ns",
    CQThu: "co-quan-thu"
};

export default async function handler(req, res) {
    // Cho phép preflight nếu sau này gọi từ domain khác
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Chỉ hỗ trợ phương thức POST" });
    }

    const { type, ma, ten, sizePerPage, valid } = req.body || {};
    const endpointPath = ALLOWED_ENDPOINTS[type];

    if (!endpointPath) {
        return res.status(400).json({ error: "Loại danh mục không hợp lệ: " + type });
    }

    const payload = {
        ma: ma || "",
        ten: ten || "",
        sizePerPage: sizePerPage || "50"
    };
    if (valid !== undefined) payload.valid = valid;

    try {
        const upstream = await fetch(
            `https://apidmdc.mof.gov.vn/api/khai-thac-pb/${endpointPath}/searchDataByCondition`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Origin": "https://dmdc.mof.gov.vn",
                    "Referer": "https://dmdc.mof.gov.vn/"
                },
                body: JSON.stringify(payload)
            }
        );

        if (!upstream.ok) {
            return res.status(upstream.status).json({ error: `Server MOF trả lỗi: ${upstream.status}` });
        }

        const data = await upstream.json();
        return res.status(200).json(data);

    } catch (err) {
        return res.status(500).json({ error: "Lỗi gọi API MOF: " + err.message });
    }
}
