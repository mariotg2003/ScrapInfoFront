export interface Product {
    id: string;
    product_name: string;
    product_price: string | number;
    product_img: string;
    product_link: string;
    product_type: string;
}

// Cubre el arranque en frío de Render, que puede tardar cerca de un minuto
const RETRY_DELAYS = [2000, 5000, 10000, 20000, 30000];

let request: Promise<Product[]> | null = null;

async function fetchProducts(): Promise<Product[]> {
    for (let attempt = 0; ; attempt++) {
        try {
            const response = await fetch('https://scrapinfo.onrender.com/select');
            if (response.ok === false) throw new Error(`HTTP ${response.status}`);
            const body = await response.json();
            const products = Array.isArray(body) ? body : body?.data;
            return Array.isArray(products) ? products : [];
        } catch (error) {
            if (attempt >= RETRY_DELAYS.length) throw error;
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAYS[attempt]));
        }
    }
}

// Todas las categorías comparten una única petición para no provocar errores 429
export function getProducts(): Promise<Product[]> {
    request ??= fetchProducts().catch(error => {
        request = null;
        throw error;
    });
    return request;
}

export function clearProducts() {
    request = null;
}
