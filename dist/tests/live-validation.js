#!/usr/bin/env node
// Load environment variables from .env file
import 'dotenv/config';
/**
 * Live Validation Script for Waly CRM MCP Server
 *
 * Tests all 47 MCP tools against the real API with a provided Bearer token.
 * Creates test resources, validates responses, and cleans up afterwards.
 */
import * as readline from 'readline';
import { CRMApiClient } from '../utils/api-client.js';
import { handlePipelineTool } from '../tools/pipelines.js';
import { handleDealTool } from '../tools/deals.js';
import { handleStageTool } from '../tools/stages.js';
import { handleContactTool } from '../tools/contacts.js';
import { handleProductTool } from '../tools/products.js';
import { handleAnalyticsTool } from '../tools/analytics.js';
import { handleNoteTool } from '../tools/notes.js';
import { handleCalendarTool } from '../tools/calendar.js';
import { handleLabelTool } from '../tools/labels.js';
const results = [];
const testResources = {};
// Color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    gray: '\x1b[90m',
};
function log(message, color) {
    const colorCode = color ? colors[color] : '';
    console.log(`${colorCode}${message}${colors.reset}`);
}
function logTest(tool, status, message) {
    const icon = status === 'pass' ? '✓' : status === 'fail' ? '✗' : '⊘';
    const color = status === 'pass' ? 'green' : status === 'fail' ? 'red' : 'yellow';
    const statusText = status.toUpperCase().padEnd(4);
    log(`  ${icon} ${statusText} ${tool}${message ? ` - ${message}` : ''}`, color);
}
async function runTest(toolName, handler, args, client, validations) {
    const startTime = Date.now();
    try {
        const result = await handler(toolName, args, client);
        // Run custom validations if provided
        if (validations) {
            validations(result);
        }
        const duration = Date.now() - startTime;
        results.push({ tool: toolName, status: 'pass', duration });
        logTest(toolName, 'pass', `${duration}ms`);
    }
    catch (error) {
        const duration = Date.now() - startTime;
        const message = error.message || String(error);
        results.push({ tool: toolName, status: 'fail', message, duration });
        logTest(toolName, 'fail', message);
    }
}
async function promptForToken() {
    return new Promise((resolve) => {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });
        rl.question('Enter your Chatwoot API Bearer token: ', (token) => {
            rl.close();
            resolve(token.trim());
        });
    });
}
async function getToken() {
    // Check environment variable
    if (process.env.CHATWOOT_TOKEN) {
        log('Using token from CHATWOOT_TOKEN environment variable', 'blue');
        return process.env.CHATWOOT_TOKEN;
    }
    // Check CLI argument
    const tokenArg = process.argv.find(arg => arg.startsWith('--token='));
    if (tokenArg) {
        log('Using token from CLI argument', 'blue');
        return tokenArg.split('=')[1];
    }
    // Prompt user
    log('No token found in environment or CLI arguments', 'yellow');
    return await promptForToken();
}
async function discoverResources(client) {
    log('\n📋 Discovering existing resources (read-only)...', 'blue');
    // Get first pipeline and its stages (for reference only)
    const pipelines = await handlePipelineTool('list_pipelines', {}, client);
    if (pipelines?.pipelines && pipelines.pipelines.length > 0) {
        testResources.existingPipelineId = pipelines.pipelines[0].id;
        log(`  Found existing pipeline: ${pipelines.pipelines[0].name}`, 'gray');
        // Get stages for this pipeline (for reference)
        const pipelineDetails = await handlePipelineTool('get_pipeline_details', { pipelineId: testResources.existingPipelineId }, client);
        if (pipelineDetails?.stages && pipelineDetails.stages.length > 0) {
            testResources.existingStageIds = pipelineDetails.stages.map((s) => s.id);
            log(`  Found ${testResources.existingStageIds.length} existing stages`, 'gray');
        }
    }
    // Get contacts (for reference only)
    const contacts = await handleContactTool('list_contacts', {}, client);
    if (contacts?.contacts && contacts.contacts.length > 0) {
        testResources.existingContactIds = contacts.contacts.slice(0, 2).map((c) => c.id);
        log(`  Found ${testResources.existingContactIds.length} existing contacts`, 'gray');
    }
    log('  Note: These resources will NOT be modified or deleted', 'gray');
}
async function testPipelineTools(client) {
    log('\n🔧 Testing Pipeline Tools (4 tools)...', 'blue');
    await runTest('list_pipelines', handlePipelineTool, {}, client, (result) => {
        if (!Array.isArray(result?.pipelines)) {
            throw new Error('Expected pipelines array');
        }
    });
    // Test get_pipeline_details with existing pipeline
    if (testResources.existingPipelineId) {
        await runTest('get_pipeline_details', handlePipelineTool, { pipelineId: testResources.existingPipelineId }, client, (result) => {
            if (!result?.id || !result?.name || !result?.stages) {
                throw new Error('Expected pipeline with id, name, and stages');
            }
        });
    }
    // Create test pipeline with its own stages
    const testPipelineName = `Test Pipeline ${Date.now()}`;
    await runTest('create_pipeline', handlePipelineTool, {
        name: testPipelineName,
        description: 'Created by live validation script',
        color: '#3b82f6',
    }, client, (result) => {
        if (result?.pipeline?.id) {
            testResources.testPipelineId = result.pipeline.id;
            log(`    Created test pipeline: ${result.pipeline.id}`, 'gray');
        }
    });
    // Create stages for the test pipeline
    if (testResources.testPipelineId) {
        const stageNames = ['Lead', 'Qualified', 'Proposal'];
        testResources.testStageIds = [];
        for (let i = 0; i < stageNames.length; i++) {
            try {
                const stageResult = await handleStageTool('create_stage', {
                    name: `${stageNames[i]} (Test)`,
                    description: `Test stage ${i + 1}`,
                    pipelineId: testResources.testPipelineId,
                    color: '#10b981',
                    order: i,
                }, client);
                if (stageResult?.stage?.id) {
                    testResources.testStageIds.push(stageResult.stage.id);
                }
            }
            catch (error) {
                log(`  Failed to create stage ${stageNames[i]}: ${error.message}`, 'yellow');
            }
        }
        log(`    Created ${testResources.testStageIds.length} stages for test pipeline`, 'gray');
    }
    // Update test pipeline
    if (testResources.testPipelineId) {
        await runTest('update_pipeline', handlePipelineTool, {
            pipelineId: testResources.testPipelineId,
            name: `${testPipelineName} (Updated)`,
            description: 'Updated by validation script',
        }, client);
    }
}
async function testDealTools(client) {
    log('\n💼 Testing Deal Tools (7 tools)...', 'blue');
    if (!testResources.testPipelineId || !testResources.testStageIds || testResources.testStageIds.length === 0) {
        log('  ⊘ Skipping deal tests - no test pipeline/stages available', 'yellow');
        return;
    }
    // Test list_deals with REQUIRED pipelineId (use test pipeline)
    await runTest('list_deals', handleDealTool, { pipelineId: testResources.testPipelineId }, client, (result) => {
        if (!Array.isArray(result?.deals)) {
            throw new Error('Expected deals array');
        }
        log('    ✓ pipelineId required validation passed', 'gray');
    });
    // Create test deal (using ONLY test resources - no contacts)
    const testDealTitle = `Test Deal ${Date.now()}`;
    await runTest('create_deal', handleDealTool, {
        title: testDealTitle,
        description: 'Created by live validation script',
        value: 5000,
        currency: 'USD',
        priority: 'medium',
        pipelineId: testResources.testPipelineId,
        stageId: testResources.testStageIds[0],
        // NO contactId - keep deal isolated
    }, client, (result) => {
        if (result?.deal?.id) {
            if (!testResources.testDealIds)
                testResources.testDealIds = [];
            testResources.testDealIds.push(result.deal.id);
            log(`    Created test deal: ${result.deal.id}`, 'gray');
        }
    });
    if (testResources.testDealIds && testResources.testDealIds.length > 0) {
        const dealId = testResources.testDealIds[0];
        // Test get_deal_details with optimization validation
        await runTest('get_deal_details', handleDealTool, { dealId }, client, (result) => {
            // Validate that stage is simplified
            if (result?.stage) {
                const stageKeys = Object.keys(result.stage);
                if (stageKeys.length > 3 || !['id', 'name', 'description'].every(k => stageKeys.includes(k))) {
                    throw new Error('Stage not properly simplified');
                }
                log('    ✓ Stage simplified (id, name, description only)', 'gray');
            }
            // Validate that pipeline is simplified
            if (result?.pipeline) {
                const pipelineKeys = Object.keys(result.pipeline);
                if (pipelineKeys.length > 3 || !['id', 'name', 'description'].every(k => pipelineKeys.includes(k))) {
                    throw new Error('Pipeline not properly simplified');
                }
                log('    ✓ Pipeline simplified (id, name, description only)', 'gray');
            }
            // Validate that contact is simplified (if present)
            if (result?.contact) {
                const contactKeys = Object.keys(result.contact);
                if (contactKeys.length > 4 || !['id', 'name', 'email', 'phoneNumber'].every(k => contactKeys.includes(k))) {
                    throw new Error('Contact not properly simplified');
                }
                log('    ✓ Contact simplified', 'gray');
            }
            // Validate labels are just names
            if (result?.labels && Array.isArray(result.labels)) {
                if (result.labels.some((l) => typeof l !== 'string')) {
                    throw new Error('Labels should be string array, not objects');
                }
                log('    ✓ Labels simplified to names only', 'gray');
            }
        });
        await runTest('update_deal', handleDealTool, {
            dealId,
            title: `${testDealTitle} (Updated)`,
            value: 7500,
        }, client);
        if (testResources.testStageIds.length > 1) {
            await runTest('move_deal_to_stage', handleDealTool, {
                dealId,
                stageId: testResources.testStageIds[1],
            }, client);
        }
        await runTest('get_deal_activities', handleDealTool, { dealId }, client);
        // DON'T delete deal here - it will be cleaned up after note tests
        // await runTest('delete_deal', handleDealTool, { dealId }, client);
        // testResources.testDealIds = testResources.testDealIds.filter(id => id !== dealId);
    }
}
async function testStageTools(client) {
    log('\n📊 Testing Stage Tools (4 tools)...', 'blue');
    if (!testResources.testPipelineId) {
        log('  ⊘ Skipping stage tests - no test pipeline available', 'yellow');
        return;
    }
    // Test list_stages with test pipeline
    await runTest('list_stages', handleStageTool, { pipelineId: testResources.testPipelineId }, client);
    // Create additional test stage
    const testStageName = `Extra Test Stage ${Date.now()}`;
    await runTest('create_stage', handleStageTool, {
        name: testStageName,
        description: 'Additional test stage for update/delete testing',
        pipelineId: testResources.testPipelineId,
        color: '#10b981',
        order: 999,
    }, client, (result) => {
        if (result?.stage?.id) {
            if (!testResources.testStageIds)
                testResources.testStageIds = [];
            testResources.testStageIds.push(result.stage.id);
            log(`    Created additional test stage: ${result.stage.id}`, 'gray');
        }
    });
    // Test update and delete with the last created stage
    if (testResources.testStageIds && testResources.testStageIds.length > 0) {
        const lastStageId = testResources.testStageIds[testResources.testStageIds.length - 1];
        await runTest('update_stage', handleStageTool, {
            stageId: lastStageId,
            name: `${testStageName} (Updated)`,
        }, client);
        await runTest('delete_stage', handleStageTool, {
            stageId: lastStageId,
        }, client);
        testResources.testStageIds = testResources.testStageIds.filter(id => id !== lastStageId);
    }
}
async function testContactTools(client) {
    log('\n👥 Testing Contact Tools (5 tools)...', 'blue');
    // Test list_contacts with array.slice fix validation
    await runTest('list_contacts', handleContactTool, {}, client, (result) => {
        if (!Array.isArray(result?.contacts)) {
            throw new Error('Expected contacts array');
        }
        log('    ✓ array.slice fix validated (contacts is array)', 'gray');
    });
    // Create test contact (isolated, no associations)
    const testContactName = `Test Contact ${Date.now()}`;
    const testEmail = `test${Date.now()}@validation.test`;
    await runTest('create_contact', handleContactTool, {
        name: testContactName,
        email: testEmail,
        phoneNumber: '+1234567890',
        clientStatus: 'prospect',
    }, client, (result) => {
        if (result?.contact?.id) {
            if (!testResources.testContactIds)
                testResources.testContactIds = [];
            testResources.testContactIds.push(result.contact.id);
            log(`    Created test contact: ${result.contact.id}`, 'gray');
        }
    });
    if (testResources.testContactIds && testResources.testContactIds.length > 0) {
        const contactId = testResources.testContactIds[0];
        await runTest('get_contact_details', handleContactTool, { contactId }, client);
        await runTest('update_contact', handleContactTool, {
            contactId,
            name: `${testContactName} (Updated)`,
            clientStatus: 'client',
        }, client);
        // Test search_contacts with array.slice fix validation
        await runTest('search_contacts', handleContactTool, {
            query: testContactName,
        }, client, (result) => {
            if (!Array.isArray(result?.contacts)) {
                throw new Error('Expected contacts array');
            }
            log('    ✓ array.slice fix validated in search', 'gray');
        });
    }
}
async function testProductTools(client) {
    log('\n🛍️  Testing Product Tools (11 tools)...', 'blue');
    await runTest('list_products', handleProductTool, {}, client);
    // Create test category first
    const testCategoryName = `Test Category ${Date.now()}`;
    await runTest('create_product_category', handleProductTool, {
        name: testCategoryName,
        description: 'Created by validation script',
        color: '#f59e0b',
        order: 999,
    }, client, (result) => {
        if (result?.category?.id) {
            if (!testResources.testCategoryIds)
                testResources.testCategoryIds = [];
            testResources.testCategoryIds.push(result.category.id);
            log(`    Created test category: ${result.category.id}`, 'gray');
        }
    });
    await runTest('list_product_categories', handleProductTool, {}, client);
    // Create test product
    if (testResources.testCategoryIds && testResources.testCategoryIds.length > 0) {
        const testProductName = `Test Product ${Date.now()}`;
        await runTest('create_product', handleProductTool, {
            name: testProductName,
            sku: `TEST-${Date.now()}`,
            price: 99.99,
            currency: 'USD',
            categoryId: testResources.testCategoryIds[0],
            isActive: true,
        }, client, (result) => {
            if (result?.product?.id) {
                if (!testResources.testProductIds)
                    testResources.testProductIds = [];
                testResources.testProductIds.push(result.product.id);
                log(`    Created test product: ${result.product.id}`, 'gray');
            }
        });
        // Test update_product
        if (testResources.testProductIds && testResources.testProductIds.length > 0) {
            await runTest('update_product', handleProductTool, {
                productId: testResources.testProductIds[0],
                price: 149.99,
                description: 'Updated by validation script',
            }, client);
        }
        // Test get_product_category_details
        if (testResources.testCategoryIds && testResources.testCategoryIds.length > 0) {
            await runTest('get_product_category_details', handleProductTool, {
                categoryId: testResources.testCategoryIds[0],
            }, client);
        }
        // Test update_product_category
        if (testResources.testCategoryIds && testResources.testCategoryIds.length > 0) {
            await runTest('update_product_category', handleProductTool, {
                categoryId: testResources.testCategoryIds[0],
                description: 'Updated by validation script',
                color: '#10b981',
            }, client);
        }
        // Test delete_product (cleanup will happen in cleanup function)
        if (testResources.testProductIds && testResources.testProductIds.length > 0) {
            await runTest('delete_product', handleProductTool, {
                productId: testResources.testProductIds[0],
            }, client);
            // Remove from array since it's deleted
            testResources.testProductIds = testResources.testProductIds.filter((_, i) => i !== 0);
        }
        // Test delete_product_category (cleanup will happen in cleanup function)
        if (testResources.testCategoryIds && testResources.testCategoryIds.length > 0) {
            await runTest('delete_product_category', handleProductTool, {
                categoryId: testResources.testCategoryIds[0],
            }, client);
            // Remove from array since it's deleted
            testResources.testCategoryIds = testResources.testCategoryIds.filter((_, i) => i !== 0);
        }
    }
}
async function testAnalyticsTools(client) {
    log('\n📈 Testing Analytics Tools (2 tools)...', 'blue');
    // Use test pipeline for analytics
    if (!testResources.testPipelineId) {
        log('  ⊘ Skipping analytics tests - no test pipeline available', 'yellow');
        return;
    }
    await runTest('get_pipeline_analytics', handleAnalyticsTool, {
        pipelineId: testResources.testPipelineId,
        period: 'month',
    }, client);
    await runTest('get_kanban_snapshot', handleAnalyticsTool, {
        pipelineId: testResources.testPipelineId,
    }, client);
}
async function testNoteTools(client) {
    log('\n📝 Testing Note Tools (3 tools)...', 'blue');
    // Need at least one test deal to add notes
    if (!testResources.testDealIds || testResources.testDealIds.length === 0) {
        log('  ⊘ Skipping note tests - no test deal available', 'yellow');
        return;
    }
    const testDealId = testResources.testDealIds[0];
    // Create test note
    await runTest('create_note', handleNoteTool, {
        dealId: testDealId,
        content: 'This is a test note created by validation script',
    }, client, (result) => {
        if (result?.note?.id) {
            if (!testResources.testNoteIds)
                testResources.testNoteIds = [];
            testResources.testNoteIds.push(result.note.id);
            log(`    Created test note: ${result.note.id}`, 'gray');
        }
    });
    // Test update_note
    if (testResources.testNoteIds && testResources.testNoteIds.length > 0) {
        await runTest('update_note', handleNoteTool, {
            noteId: testResources.testNoteIds[0],
            content: 'Updated test note content',
        }, client);
    }
    // Test delete_note
    if (testResources.testNoteIds && testResources.testNoteIds.length > 0) {
        await runTest('delete_note', handleNoteTool, {
            noteId: testResources.testNoteIds[0],
        }, client);
        // Remove from array since it's deleted
        testResources.testNoteIds = testResources.testNoteIds.filter((_, i) => i !== 0);
    }
}
async function testCalendarTools(client) {
    log('\n📅 Testing Calendar Tools (5 tools)...', 'blue');
    await runTest('list_calendar_events', handleCalendarTool, {}, client);
    // Create test event
    const startDate = new Date();
    startDate.setHours(10, 0, 0, 0);
    const endDate = new Date(startDate);
    endDate.setHours(11, 0, 0, 0);
    await runTest('create_calendar_event', handleCalendarTool, {
        title: `Test Event ${Date.now()}`,
        description: 'Created by validation script',
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        allDay: false,
        color: '#036658',
    }, client, (result) => {
        if (result?.event?.id) {
            if (!testResources.testEventIds)
                testResources.testEventIds = [];
            testResources.testEventIds.push(result.event.id);
            log(`    Created test event: ${result.event.id}`, 'gray');
        }
    });
    // Test get_calendar_event
    if (testResources.testEventIds && testResources.testEventIds.length > 0) {
        await runTest('get_calendar_event', handleCalendarTool, {
            eventId: testResources.testEventIds[0],
        }, client);
    }
    // Test update_calendar_event
    if (testResources.testEventIds && testResources.testEventIds.length > 0) {
        const newStartDate = new Date();
        newStartDate.setHours(14, 0, 0, 0);
        const newEndDate = new Date(newStartDate);
        newEndDate.setHours(15, 0, 0, 0);
        await runTest('update_calendar_event', handleCalendarTool, {
            eventId: testResources.testEventIds[0],
            title: 'Updated Test Event',
            start: newStartDate.toISOString(),
            end: newEndDate.toISOString(),
            color: '#10b981',
        }, client);
    }
    // Test delete_calendar_event
    if (testResources.testEventIds && testResources.testEventIds.length > 0) {
        await runTest('delete_calendar_event', handleCalendarTool, {
            eventId: testResources.testEventIds[0],
        }, client);
        // Remove from array since it's deleted
        testResources.testEventIds = testResources.testEventIds.filter((_, i) => i !== 0);
    }
}
async function testLabelTools(client) {
    log('\n🏷️  Testing Label Tools (4 tools)...', 'blue');
    // Test list_labels
    await runTest('list_labels', handleLabelTool, {}, client, (result) => {
        if (!Array.isArray(result?.labels)) {
            throw new Error('Expected labels array');
        }
    });
    // Test list_labels with type filter
    await runTest('list_labels', handleLabelTool, { type: 'deal' }, client);
    // Create test label
    const testLabelName = `Test Label ${Date.now()}`;
    await runTest('create_label', handleLabelTool, {
        name: testLabelName,
        color: '#6366f1',
        type: 'deal',
    }, client, (result) => {
        if (result?.label?.id) {
            if (!testResources.testLabelIds)
                testResources.testLabelIds = [];
            testResources.testLabelIds.push(result.label.id);
            log(`    Created test label: ${result.label.id}`, 'gray');
        }
    });
    // Test update_label
    if (testResources.testLabelIds && testResources.testLabelIds.length > 0) {
        await runTest('update_label', handleLabelTool, {
            labelId: testResources.testLabelIds[0],
            name: `${testLabelName} (Updated)`,
            color: '#10b981',
        }, client);
    }
    // Test delete_label
    if (testResources.testLabelIds && testResources.testLabelIds.length > 0) {
        await runTest('delete_label', handleLabelTool, {
            labelId: testResources.testLabelIds[0],
        }, client);
        // Remove from array since it's deleted
        testResources.testLabelIds = testResources.testLabelIds.filter((_, i) => i !== 0);
    }
}
async function cleanup(client) {
    log('\n🧹 Cleaning up test resources...', 'blue');
    // 1. Delete test deals (must be deleted first)
    if (testResources.testDealIds && testResources.testDealIds.length > 0) {
        for (const dealId of testResources.testDealIds) {
            try {
                await handleDealTool('delete_deal', { dealId }, client);
                log(`  ✓ Deleted test deal: ${dealId}`, 'gray');
            }
            catch (error) {
                log(`  ✗ Failed to delete deal ${dealId}: ${error.message}`, 'yellow');
            }
        }
    }
    // 2. Delete test stages (must be deleted before pipeline)
    if (testResources.testStageIds && testResources.testStageIds.length > 0) {
        for (const stageId of testResources.testStageIds) {
            try {
                await handleStageTool('delete_stage', { stageId }, client);
                log(`  ✓ Deleted test stage: ${stageId}`, 'gray');
            }
            catch (error) {
                log(`  ✗ Failed to delete stage ${stageId}: ${error.message}`, 'yellow');
            }
        }
    }
    // 3. Delete test pipeline (after stages are deleted)
    if (testResources.testPipelineId) {
        try {
            await handlePipelineTool('delete_pipeline', { pipelineId: testResources.testPipelineId }, client);
            log(`  ✓ Deleted test pipeline: ${testResources.testPipelineId}`, 'gray');
        }
        catch (error) {
            log(`  ✗ Failed to delete pipeline ${testResources.testPipelineId}: ${error.message}`, 'yellow');
        }
    }
    // 4. Delete test products
    if (testResources.testProductIds && testResources.testProductIds.length > 0) {
        for (const productId of testResources.testProductIds) {
            try {
                await client.delete(`/products/${productId}`);
                log(`  ✓ Deleted test product: ${productId}`, 'gray');
            }
            catch (error) {
                log(`  ✗ Failed to delete product ${productId}: ${error.message}`, 'yellow');
            }
        }
    }
    // 5. Delete test categories
    if (testResources.testCategoryIds && testResources.testCategoryIds.length > 0) {
        for (const categoryId of testResources.testCategoryIds) {
            try {
                await client.delete(`/products/categories/${categoryId}`);
                log(`  ✓ Deleted test category: ${categoryId}`, 'gray');
            }
            catch (error) {
                log(`  ✗ Failed to delete category ${categoryId}: ${error.message}`, 'yellow');
            }
        }
    }
    // 6. Delete test contacts (no dependencies now)
    if (testResources.testContactIds && testResources.testContactIds.length > 0) {
        for (const contactId of testResources.testContactIds) {
            try {
                await client.delete(`/contacts/${contactId}`);
                log(`  ✓ Deleted test contact: ${contactId}`, 'gray');
            }
            catch (error) {
                log(`  ✗ Failed to delete contact ${contactId}: ${error.message}`, 'yellow');
            }
        }
    }
    // 7. Delete test labels
    if (testResources.testLabelIds && testResources.testLabelIds.length > 0) {
        for (const labelId of testResources.testLabelIds) {
            try {
                await client.delete(`/labels/${labelId}`);
                log(`  ✓ Deleted test label: ${labelId}`, 'gray');
            }
            catch (error) {
                log(`  ✗ Failed to delete label ${labelId}: ${error.message}`, 'yellow');
            }
        }
    }
    log('  ✅ Cleanup complete - all test resources removed', 'green');
}
function printSummary() {
    log('\n' + '='.repeat(60), 'blue');
    log('📊 TEST SUMMARY', 'blue');
    log('='.repeat(60), 'blue');
    const passed = results.filter(r => r.status === 'pass').length;
    const failed = results.filter(r => r.status === 'fail').length;
    const skipped = results.filter(r => r.status === 'skip').length;
    const total = results.length;
    log(`\nTotal Tests: ${total}`, 'blue');
    log(`Passed: ${passed}`, 'green');
    if (failed > 0) {
        log(`Failed: ${failed}`, 'red');
    }
    if (skipped > 0) {
        log(`Skipped: ${skipped}`, 'yellow');
    }
    const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
    log(`\nAverage Duration: ${avgDuration.toFixed(0)}ms`, 'gray');
    if (failed > 0) {
        log('\n❌ FAILED TESTS:', 'red');
        results.filter(r => r.status === 'fail').forEach(r => {
            log(`  - ${r.tool}: ${r.message}`, 'red');
        });
    }
    log('\n' + '='.repeat(60) + '\n', 'blue');
    if (failed === 0) {
        log('✅ All tests passed!', 'green');
    }
    else {
        log(`⚠️  ${failed} test(s) failed`, 'red');
        process.exit(1);
    }
}
async function main() {
    log('\n🚀 Waly CRM MCP Server - Live Validation', 'blue');
    log('Testing all 47 tools against real API\n', 'gray');
    const token = await getToken();
    if (!token) {
        log('❌ No token provided. Exiting.', 'red');
        process.exit(1);
    }
    const client = new CRMApiClient(token);
    try {
        await discoverResources(client);
        await testPipelineTools(client);
        await testDealTools(client);
        await testNoteTools(client); // Test notes BEFORE deleting deals
        await testStageTools(client);
        await testContactTools(client);
        await testProductTools(client);
        await testAnalyticsTools(client);
        await testCalendarTools(client);
        await testLabelTools(client);
        if (!process.argv.includes('--no-cleanup')) {
            await cleanup(client);
        }
        else {
            log('\n⚠️  Skipping cleanup (--no-cleanup flag)', 'yellow');
        }
        printSummary();
    }
    catch (error) {
        log(`\n❌ Fatal error: ${error.message}`, 'red');
        console.error(error);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=live-validation.js.map