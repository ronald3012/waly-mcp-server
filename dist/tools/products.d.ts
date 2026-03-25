/**
 * Product Management Tools
 *
 * Tools for managing products and product catalog in Waly CRM
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * List products with optional filters
 * Returns summarized products to reduce token consumption
 */
export declare function listProducts(client: CRMApiClient, args?: unknown): Promise<any>;
/**
 * Get detailed information about a specific product
 */
export declare function getProductDetails(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * List product categories
 * Returns summarized categories to reduce token consumption
 */
export declare function listProductCategories(client: CRMApiClient): Promise<any>;
/**
 * Create a new product category
 */
export declare function createProductCategory(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Create a new product
 */
export declare function createProduct(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Add a product to a deal
 */
export declare function addProductToDeal(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    dealProduct: any;
    message: string;
}>;
/**
 * Update an existing product
 */
export declare function updateProduct(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    product: any;
    message: string;
}>;
/**
 * Delete a product
 */
export declare function deleteProduct(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    message: any;
}>;
/**
 * Get detailed information about a specific product category
 */
export declare function getProductCategoryDetails(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Update an existing product category
 */
export declare function updateProductCategory(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    category: any;
    message: string;
}>;
/**
 * Delete a product category
 */
export declare function deleteProductCategory(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    message: any;
}>;
/**
 * MCP Tool definitions for products
 */
export declare const productTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            categoryId: {
                type: string;
                description: string;
            };
            isActive: {
                type: string;
                description: string;
                default?: undefined;
            };
            search: {
                type: string;
                description: string;
            };
            productId?: undefined;
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
            sku?: undefined;
            price?: undefined;
            currency?: undefined;
            imageUrl?: undefined;
            images?: undefined;
            dealId?: undefined;
            quantity?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            productId: {
                type: string;
                description: string;
            };
            categoryId?: undefined;
            isActive?: undefined;
            search?: undefined;
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
            sku?: undefined;
            price?: undefined;
            currency?: undefined;
            imageUrl?: undefined;
            images?: undefined;
            dealId?: undefined;
            quantity?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            categoryId?: undefined;
            isActive?: undefined;
            search?: undefined;
            productId?: undefined;
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
            sku?: undefined;
            price?: undefined;
            currency?: undefined;
            imageUrl?: undefined;
            images?: undefined;
            dealId?: undefined;
            quantity?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            name: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            color: {
                type: string;
                description: string;
            };
            order: {
                type: string;
                description: string;
            };
            categoryId?: undefined;
            isActive?: undefined;
            search?: undefined;
            productId?: undefined;
            sku?: undefined;
            price?: undefined;
            currency?: undefined;
            imageUrl?: undefined;
            images?: undefined;
            dealId?: undefined;
            quantity?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            name: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            sku: {
                type: string;
                description: string;
            };
            price: {
                type: string;
                description: string;
            };
            currency: {
                type: string;
                description: string;
                default: string;
            };
            isActive: {
                type: string;
                description: string;
                default: boolean;
            };
            categoryId: {
                type: string;
                description: string;
            };
            imageUrl: {
                type: string;
                description: string;
            };
            images: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            search?: undefined;
            productId?: undefined;
            color?: undefined;
            order?: undefined;
            dealId?: undefined;
            quantity?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            dealId: {
                type: string;
                description: string;
            };
            productId: {
                type: string;
                description: string;
            };
            quantity: {
                type: string;
                description: string;
                default: number;
            };
            price: {
                type: string;
                description: string;
            };
            categoryId?: undefined;
            isActive?: undefined;
            search?: undefined;
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
            sku?: undefined;
            currency?: undefined;
            imageUrl?: undefined;
            images?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            productId: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            sku: {
                type: string;
                description: string;
            };
            price: {
                type: string;
                description: string;
            };
            currency: {
                type: string;
                description: string;
                default?: undefined;
            };
            isActive: {
                type: string;
                description: string;
                default?: undefined;
            };
            categoryId: {
                type: string;
                description: string;
            };
            imageUrl: {
                type: string;
                description: string;
            };
            images: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            search?: undefined;
            color?: undefined;
            order?: undefined;
            dealId?: undefined;
            quantity?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            categoryId: {
                type: string;
                description: string;
            };
            isActive?: undefined;
            search?: undefined;
            productId?: undefined;
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
            sku?: undefined;
            price?: undefined;
            currency?: undefined;
            imageUrl?: undefined;
            images?: undefined;
            dealId?: undefined;
            quantity?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            categoryId: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            color: {
                type: string;
                description: string;
            };
            order: {
                type: string;
                description: string;
            };
            isActive?: undefined;
            search?: undefined;
            productId?: undefined;
            sku?: undefined;
            price?: undefined;
            currency?: undefined;
            imageUrl?: undefined;
            images?: undefined;
            dealId?: undefined;
            quantity?: undefined;
        };
        required: string[];
    };
})[];
/**
 * Handle product tool calls
 */
export declare function handleProductTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=products.d.ts.map