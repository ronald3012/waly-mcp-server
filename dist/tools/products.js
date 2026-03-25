/**
 * Product Management Tools
 *
 * Tools for managing products and product catalog in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { summarizeProductForList, summarizeCategory, limitArray, addResponseNote } from '../utils/response-formatter.js';
/**
 * List products with optional filters
 * Returns summarized products to reduce token consumption
 */
export async function listProducts(client, args = {}) {
    const schema = z.object({
        categoryId: validators.categoryId,
        isActive: z.boolean().optional().default(true), // Default to active only
        search: validators.search,
        limit: z.number().int().min(1).max(100).optional().default(20),
    });
    const filters = validateArgs(schema, args);
    // Build query params
    const params = {};
    if (filters.categoryId)
        params.categoryId = filters.categoryId;
    if (filters.isActive !== undefined)
        params.isActive = String(filters.isActive);
    if (filters.search)
        params.search = filters.search;
    const response = await client.get('/products', params);
    if (!response.success) {
        throw new Error(`Failed to list products: ${response.error}`);
    }
    const allProducts = response.data || [];
    const limit = filters.limit || 20;
    const limitedProducts = limitArray(allProducts, limit);
    // Summarize each product to reduce token usage
    const summarizedProducts = limitedProducts.map(summarizeProductForList);
    return addResponseNote({
        products: summarizedProducts,
        count: allProducts.length,
        returned: summarizedProducts.length,
        hasMore: allProducts.length > limit,
        filters,
    }, allProducts.length > limit
        ? `Showing first ${limit} of ${allProducts.length} products. Use get_product_details(productId) for complete information.`
        : 'Use get_product_details(productId) for complete information about a specific product.');
}
/**
 * Get detailed information about a specific product
 */
export async function getProductDetails(client, args) {
    const schema = z.object({
        productId: validators.productId,
    });
    const { productId } = validateArgs(schema, args);
    const response = await client.get(`/products/${productId}`);
    if (!response.success) {
        throw new Error(`Failed to get product details: ${response.error}`);
    }
    return response.data;
}
/**
 * List product categories
 * Returns summarized categories to reduce token consumption
 */
export async function listProductCategories(client) {
    const response = await client.get('/products/categories');
    if (!response.success) {
        throw new Error(`Failed to list product categories: ${response.error}`);
    }
    const allCategories = response.data || [];
    // Summarize each category
    const summarizedCategories = allCategories.map(summarizeCategory);
    return addResponseNote({
        categories: summarizedCategories,
        count: summarizedCategories.length,
    }, 'Product categories with product counts. Use list_products(categoryId) to see products in a category.');
}
/**
 * Create a new product category
 */
export async function createProductCategory(client, args) {
    const schema = z.object({
        name: z.string().min(1, 'Category name is required'),
        description: z.string().optional(),
        color: z.string().optional(),
        order: z.number().int().optional(),
    });
    const data = validateArgs(schema, args);
    const response = await client.post('/products/categories', data);
    if (!response.success) {
        throw new Error(`Failed to create product category: ${response.error}`);
    }
    return addResponseNote({
        success: true,
        category: summarizeCategory(response.data),
        message: `Category "${data.name}" created successfully`,
    }, 'Product category created. Use list_product_categories() to see all categories.');
}
/**
 * Create a new product
 */
export async function createProduct(client, args) {
    const schema = z.object({
        name: z.string().min(1, 'Product name is required').max(200),
        description: z.string().optional(),
        sku: z.string().max(100).optional(),
        price: z.number().min(0).nullable().optional(),
        currency: z.string().length(3).default('USD'),
        isActive: z.boolean().default(true),
        categoryId: z.string().optional().nullable(),
        imageUrl: z.string().optional().nullable(),
        images: z.array(z.string()).optional().nullable(),
        metadata: z.record(z.string(), z.unknown()).optional().nullable(),
    });
    const data = validateArgs(schema, args);
    const response = await client.post('/products', data);
    if (!response.success) {
        throw new Error(`Failed to create product: ${response.error}`);
    }
    return addResponseNote({
        success: true,
        product: summarizeProductForList(response.data),
        message: `Product "${data.name}" created successfully`,
    }, 'Product created. Use get_product_details(productId) for complete information.');
}
/**
 * Add a product to a deal
 */
export async function addProductToDeal(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
        productId: validators.productId,
        quantity: z.number().int().min(1).default(1),
        price: validators.productPrice, // Price at time of deal (can override product price)
    });
    const data = validateArgs(schema, args);
    // This would require a specific endpoint in the CRM
    // For now, we'll document it as a feature to be implemented
    const response = await client.post(`/deals/${data.dealId}/products`, {
        productId: data.productId,
        quantity: data.quantity,
        price: data.price,
    });
    if (!response.success) {
        throw new Error(`Failed to add product to deal: ${response.error}`);
    }
    return {
        success: true,
        dealProduct: response.data,
        message: `Product added to deal successfully`,
    };
}
/**
 * Update an existing product
 */
export async function updateProduct(client, args) {
    const schema = z.object({
        productId: validators.productId,
        name: z.string().min(1).max(200).optional(),
        description: z.string().optional(),
        sku: z.string().max(100).optional(),
        price: z.number().min(0).nullable().optional(),
        currency: z.string().length(3).optional(),
        isActive: z.boolean().optional(),
        categoryId: z.string().optional().nullable(),
        imageUrl: z.string().optional().nullable(),
        images: z.array(z.string()).optional().nullable(),
        metadata: z.record(z.string(), z.unknown()).optional().nullable(),
    });
    const { productId, ...updateData } = validateArgs(schema, args);
    const response = await client.put(`/products/${productId}`, updateData);
    if (!response.success) {
        throw new Error(`Failed to update product: ${response.error}`);
    }
    return {
        success: true,
        product: summarizeProductForList(response.data),
        message: 'Product updated successfully',
    };
}
/**
 * Delete a product
 */
export async function deleteProduct(client, args) {
    const schema = z.object({
        productId: validators.productId,
    });
    const { productId } = validateArgs(schema, args);
    const response = await client.delete(`/products/${productId}`);
    if (!response.success) {
        throw new Error(`Failed to delete product: ${response.error}`);
    }
    return {
        success: true,
        message: response.data?.message || 'Product deleted successfully',
    };
}
/**
 * Get detailed information about a specific product category
 */
export async function getProductCategoryDetails(client, args) {
    const schema = z.object({
        categoryId: validators.categoryId,
    });
    const { categoryId } = validateArgs(schema, args);
    const response = await client.get(`/products/categories/${categoryId}`);
    if (!response.success) {
        throw new Error(`Failed to get product category details: ${response.error}`);
    }
    return response.data;
}
/**
 * Update an existing product category
 */
export async function updateProductCategory(client, args) {
    const schema = z.object({
        categoryId: validators.categoryId,
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        color: z.string().optional(),
        order: z.number().int().optional(),
    });
    const { categoryId, ...updateData } = validateArgs(schema, args);
    const response = await client.put(`/products/categories/${categoryId}`, updateData);
    if (!response.success) {
        throw new Error(`Failed to update product category: ${response.error}`);
    }
    return {
        success: true,
        category: summarizeCategory(response.data),
        message: 'Product category updated successfully',
    };
}
/**
 * Delete a product category
 */
export async function deleteProductCategory(client, args) {
    const schema = z.object({
        categoryId: validators.categoryId,
    });
    const { categoryId } = validateArgs(schema, args);
    const response = await client.delete(`/products/categories/${categoryId}`);
    if (!response.success) {
        throw new Error(`Failed to delete product category: ${response.error}`);
    }
    return {
        success: true,
        message: response.data?.message || 'Product category deleted successfully',
    };
}
/**
 * MCP Tool definitions for products
 */
export const productTools = [
    {
        name: 'list_products',
        description: 'List all products in the catalog with optional filters.',
        inputSchema: {
            type: 'object',
            properties: {
                categoryId: {
                    type: 'string',
                    description: 'Filter by category ID',
                },
                isActive: {
                    type: 'boolean',
                    description: 'Filter by active status',
                },
                search: {
                    type: 'string',
                    description: 'Search in product name and SKU',
                },
            },
        },
    },
    {
        name: 'get_product_details',
        description: 'Get detailed information about a specific product including AI analysis if available.',
        inputSchema: {
            type: 'object',
            properties: {
                productId: {
                    type: 'string',
                    description: 'The ID of the product to retrieve',
                },
            },
            required: ['productId'],
        },
    },
    {
        name: 'list_product_categories',
        description: 'List all product categories in the organization.',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    },
    {
        name: 'create_product_category',
        description: 'Create a new product category.',
        inputSchema: {
            type: 'object',
            properties: {
                name: {
                    type: 'string',
                    description: 'Category name',
                },
                description: {
                    type: 'string',
                    description: 'Optional description',
                },
                color: {
                    type: 'string',
                    description: 'Optional color code (e.g., #f59e0b)',
                },
                order: {
                    type: 'number',
                    description: 'Optional display order',
                },
            },
            required: ['name'],
        },
    },
    {
        name: 'create_product',
        description: 'Create a new product in the catalog.',
        inputSchema: {
            type: 'object',
            properties: {
                name: {
                    type: 'string',
                    description: 'Product name',
                },
                description: {
                    type: 'string',
                    description: 'Optional product description',
                },
                sku: {
                    type: 'string',
                    description: 'Optional SKU code',
                },
                price: {
                    type: 'number',
                    description: 'Product price',
                },
                currency: {
                    type: 'string',
                    description: 'Currency code (e.g., USD, EUR)',
                    default: 'USD',
                },
                isActive: {
                    type: 'boolean',
                    description: 'Whether product is active',
                    default: true,
                },
                categoryId: {
                    type: 'string',
                    description: 'Optional category ID',
                },
                imageUrl: {
                    type: 'string',
                    description: 'Optional main image URL',
                },
                images: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Optional array of image URLs',
                },
            },
            required: ['name'],
        },
    },
    {
        name: 'add_product_to_deal',
        description: 'Add a product to a deal with specified quantity and price.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal',
                },
                productId: {
                    type: 'string',
                    description: 'The ID of the product to add',
                },
                quantity: {
                    type: 'number',
                    description: 'Quantity of the product',
                    default: 1,
                },
                price: {
                    type: 'number',
                    description: 'Price per unit (can override product default price)',
                },
            },
            required: ['dealId', 'productId'],
        },
    },
    {
        name: 'update_product',
        description: 'Update an existing product. All fields are optional.',
        inputSchema: {
            type: 'object',
            properties: {
                productId: {
                    type: 'string',
                    description: 'The ID of the product to update',
                },
                name: {
                    type: 'string',
                    description: 'New product name',
                },
                description: {
                    type: 'string',
                    description: 'New product description',
                },
                sku: {
                    type: 'string',
                    description: 'New SKU code',
                },
                price: {
                    type: 'number',
                    description: 'New product price',
                },
                currency: {
                    type: 'string',
                    description: 'Currency code (e.g., USD, EUR)',
                },
                isActive: {
                    type: 'boolean',
                    description: 'Whether product is active',
                },
                categoryId: {
                    type: 'string',
                    description: 'Category ID (use null to remove category)',
                },
                imageUrl: {
                    type: 'string',
                    description: 'Main image URL',
                },
                images: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Array of image URLs',
                },
            },
            required: ['productId'],
        },
    },
    {
        name: 'delete_product',
        description: 'Delete a product permanently from the catalog.',
        inputSchema: {
            type: 'object',
            properties: {
                productId: {
                    type: 'string',
                    description: 'The ID of the product to delete',
                },
            },
            required: ['productId'],
        },
    },
    {
        name: 'get_product_category_details',
        description: 'Get detailed information about a specific product category.',
        inputSchema: {
            type: 'object',
            properties: {
                categoryId: {
                    type: 'string',
                    description: 'The ID of the category to retrieve',
                },
            },
            required: ['categoryId'],
        },
    },
    {
        name: 'update_product_category',
        description: 'Update an existing product category. All fields are optional.',
        inputSchema: {
            type: 'object',
            properties: {
                categoryId: {
                    type: 'string',
                    description: 'The ID of the category to update',
                },
                name: {
                    type: 'string',
                    description: 'New category name',
                },
                description: {
                    type: 'string',
                    description: 'New category description',
                },
                color: {
                    type: 'string',
                    description: 'New color code (e.g., #f59e0b)',
                },
                order: {
                    type: 'number',
                    description: 'New display order',
                },
            },
            required: ['categoryId'],
        },
    },
    {
        name: 'delete_product_category',
        description: 'Delete a product category permanently. Products in this category will have their categoryId set to null.',
        inputSchema: {
            type: 'object',
            properties: {
                categoryId: {
                    type: 'string',
                    description: 'The ID of the category to delete',
                },
            },
            required: ['categoryId'],
        },
    },
];
/**
 * Handle product tool calls
 */
export async function handleProductTool(toolName, args, client) {
    switch (toolName) {
        case 'list_products':
            return await listProducts(client, args);
        case 'get_product_details':
            return await getProductDetails(client, args);
        case 'list_product_categories':
            return await listProductCategories(client);
        case 'create_product_category':
            return await createProductCategory(client, args);
        case 'create_product':
            return await createProduct(client, args);
        case 'add_product_to_deal':
            return await addProductToDeal(client, args);
        case 'update_product':
            return await updateProduct(client, args);
        case 'delete_product':
            return await deleteProduct(client, args);
        case 'get_product_category_details':
            return await getProductCategoryDetails(client, args);
        case 'update_product_category':
            return await updateProductCategory(client, args);
        case 'delete_product_category':
            return await deleteProductCategory(client, args);
        default:
            throw new Error(`Unknown product tool: ${toolName}`);
    }
}
//# sourceMappingURL=products.js.map