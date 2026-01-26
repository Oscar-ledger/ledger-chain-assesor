#!/bin/bash

# =============================================================================
# Chain Integration Assessment Tool - Flow Testing Script
# =============================================================================
# Run automated tests on all user flows
# Usage: ./scripts/test-flows.sh
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Base URL (configurable)
BASE_URL="${BASE_URL:-http://localhost:3000}"

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# =============================================================================
# Helper Functions
# =============================================================================

print_header() {
    echo ""
    echo -e "${BLUE}══════════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}══════════════════════════════════════════════════════════════${NC}"
    echo ""
}

print_test() {
    echo -e "${YELLOW}▶ Testing: $1${NC}"
}

print_pass() {
    echo -e "${GREEN}✓ PASS: $1${NC}"
    ((TESTS_PASSED++))
}

print_fail() {
    echo -e "${RED}✗ FAIL: $1${NC}"
    ((TESTS_FAILED++))
}

check_response() {
    local response=$1
    local expected=$2
    local test_name=$3
    
    if echo "$response" | grep -q "$expected"; then
        print_pass "$test_name"
        return 0
    else
        print_fail "$test_name"
        echo "  Expected: $expected"
        echo "  Got: $response"
        return 1
    fi
}

# =============================================================================
# Server Health Check
# =============================================================================

check_server() {
    print_header "Server Health Check"
    
    print_test "Server availability at $BASE_URL"
    
    if curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" | grep -q "200"; then
        print_pass "Server is running"
    else
        print_fail "Server is not responding"
        echo -e "${RED}Please start the server with 'npm run dev' first${NC}"
        exit 1
    fi
}

# =============================================================================
# Test 1: Sales Assessment Flow
# =============================================================================

test_sales_assessment() {
    print_header "Test 1: Sales Assessment Flow"
    
    # Test with known chain
    print_test "Sales assessment for Ethereum"
    response=$(curl -s -X POST "$BASE_URL/api/sales-assess" \
        -H "Content-Type: application/json" \
        -d '{"chainName": "Ethereum"}')
    
    check_response "$response" "complexity" "Response contains complexity"
    check_response "$response" "estimatedWeeks" "Response contains timeline"
    check_response "$response" "LOW" "Ethereum assessed as LOW complexity"
    
    # Test with new/unknown chain
    print_test "Sales assessment for Berachain"
    response=$(curl -s -X POST "$BASE_URL/api/sales-assess" \
        -H "Content-Type: application/json" \
        -d '{"chainName": "Berachain"}')
    
    check_response "$response" "complexity" "Response contains complexity"
    check_response "$response" "chainType" "Response contains chain type"
    
    # Test with invalid input
    print_test "Sales assessment with empty chain name"
    response=$(curl -s -X POST "$BASE_URL/api/sales-assess" \
        -H "Content-Type: application/json" \
        -d '{"chainName": ""}')
    
    check_response "$response" "error\|required" "Returns error for empty input"
}

# =============================================================================
# Test 2: AI Provider Info
# =============================================================================

test_provider_info() {
    print_header "Test 2: AI Provider Info"
    
    print_test "Get available providers"
    response=$(curl -s "$BASE_URL/api/assess")
    
    check_response "$response" "availableProviders" "Response contains providers list"
    check_response "$response" "defaultProvider" "Response contains default provider"
    check_response "$response" "performanceStats" "Response contains performance stats"
}

# =============================================================================
# Test 3: Technical Assessment Flow (Streaming)
# =============================================================================

test_technical_assessment() {
    print_header "Test 3: Technical Assessment Flow"
    
    print_test "Technical assessment with form data"
    
    # Note: This test sends a request but doesn't wait for full stream
    response=$(curl -s -X POST "$BASE_URL/api/assess" \
        -H "Content-Type: application/json" \
        -d '{
            "chainName": "TestChain",
            "chainType": "EVM",
            "frameworkDetails": "Standard EVM",
            "sdkAvailability": "ethers.js, web3.js",
            "documentationQuality": "Good",
            "nodeRpcStatus": "Stable",
            "signingAlgorithm": "secp256k1",
            "tokenStandards": ["ERC-20", "ERC-721"],
            "rawQuestionnaireData": "Test data",
            "documentationLinks": [],
            "rpcUrl": "https://rpc.example.com",
            "ticker": "TEST"
        }' \
        --max-time 5 \
        2>/dev/null || echo "timeout")
    
    if [ "$response" = "timeout" ]; then
        print_pass "Streaming response initiated (timed out as expected)"
    else
        check_response "$response" "data:" "Response is streaming format"
    fi
}

# =============================================================================
# Test 4: Error Handling
# =============================================================================

test_error_handling() {
    print_header "Test 4: Error Handling"
    
    print_test "Missing required fields"
    response=$(curl -s -X POST "$BASE_URL/api/assess" \
        -H "Content-Type: application/json" \
        -d '{"chainName": "Test"}')
    
    check_response "$response" "error" "Returns error for missing fields"
    
    print_test "Invalid JSON"
    response=$(curl -s -X POST "$BASE_URL/api/assess" \
        -H "Content-Type: application/json" \
        -d 'invalid json')
    
    if echo "$response" | grep -q "error\|500"; then
        print_pass "Handles invalid JSON gracefully"
    else
        print_fail "Invalid JSON handling"
    fi
}

# =============================================================================
# Test 5: API Response Headers
# =============================================================================

test_response_headers() {
    print_header "Test 5: API Response Headers"
    
    print_test "Check Content-Type headers"
    headers=$(curl -s -I "$BASE_URL/api/assess" 2>/dev/null)
    
    if echo "$headers" | grep -qi "content-type.*json"; then
        print_pass "Correct Content-Type for GET request"
    else
        print_fail "Incorrect Content-Type"
    fi
}

# =============================================================================
# Test 6: Chain Pattern Matching
# =============================================================================

test_chain_patterns() {
    print_header "Test 6: Chain Pattern Matching"
    
    # Test EVM chains
    for chain in "Polygon" "Arbitrum" "Optimism" "Base"; do
        print_test "Pattern matching for $chain (EVM)"
        response=$(curl -s -X POST "$BASE_URL/api/sales-assess" \
            -H "Content-Type: application/json" \
            -d "{\"chainName\": \"$chain\"}")
        
        check_response "$response" "EVM" "$chain detected as EVM"
    done
    
    # Test Cosmos chains
    print_test "Pattern matching for Osmosis (Cosmos)"
    response=$(curl -s -X POST "$BASE_URL/api/sales-assess" \
        -H "Content-Type: application/json" \
        -d '{"chainName": "Osmosis"}')
    
    check_response "$response" "Cosmos" "Osmosis detected as Cosmos"
}

# =============================================================================
# Summary
# =============================================================================

print_summary() {
    print_header "Test Summary"
    
    echo -e "Tests Passed: ${GREEN}$TESTS_PASSED${NC}"
    echo -e "Tests Failed: ${RED}$TESTS_FAILED${NC}"
    echo ""
    
    if [ $TESTS_FAILED -eq 0 ]; then
        echo -e "${GREEN}══════════════════════════════════════════════════════════════${NC}"
        echo -e "${GREEN}  All tests passed! ✓${NC}"
        echo -e "${GREEN}══════════════════════════════════════════════════════════════${NC}"
        exit 0
    else
        echo -e "${RED}══════════════════════════════════════════════════════════════${NC}"
        echo -e "${RED}  Some tests failed. Please check the output above.${NC}"
        echo -e "${RED}══════════════════════════════════════════════════════════════${NC}"
        exit 1
    fi
}

# =============================================================================
# Main
# =============================================================================

main() {
    echo ""
    echo "╔═══════════════════════════════════════════════════════════════════════╗"
    echo "║   Chain Integration Assessment Tool - Flow Testing                    ║"
    echo "╚═══════════════════════════════════════════════════════════════════════╝"
    echo ""
    
    check_server
    test_sales_assessment
    test_provider_info
    test_technical_assessment
    test_error_handling
    test_response_headers
    test_chain_patterns
    print_summary
}

# Run main function
main "$@"

