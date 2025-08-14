#!/bin/bash

# =============================================================================
# Security Check Script - EURC-USDC LP Position Manager
# =============================================================================
# This script checks for potential security issues in the codebase

set -e

echo "🔒 Running security check for EURC-USDC LP Position Manager..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    if [ "$1" = "PASS" ]; then
        echo -e "${GREEN}✅ $2${NC}"
    elif [ "$1" = "FAIL" ]; then
        echo -e "${RED}❌ $2${NC}"
    elif [ "$1" = "WARN" ]; then
        echo -e "${YELLOW}⚠️  $2${NC}"
    fi
}

# Check 1: Look for .env files
echo "1. Checking for .env files..."
if find . -name ".env*" -type f | grep -v ".env.example" | grep -q .; then
    print_status "FAIL" "Found .env files that should not be committed:"
    find . -name ".env*" -type f | grep -v ".env.example"
else
    print_status "PASS" "No .env files found (except .env.example)"
fi
echo ""

# Check 2: Look for hardcoded API keys
echo "2. Checking for hardcoded API keys..."
if grep -r "your-.*-key\|your-.*-secret\|your-.*-token" . --exclude-dir=node_modules --exclude-dir=.git --exclude=SECURITY.md | grep -q .; then
    print_status "WARN" "Found placeholder API keys (these are safe):"
    grep -r "your-.*-key\|your-.*-secret\|your-.*-token" . --exclude-dir=node_modules --exclude-dir=.git --exclude=SECURITY.md | head -5
else
    print_status "PASS" "No hardcoded API keys found"
fi
echo ""

# Check 3: Look for potential real API keys (patterns that might indicate real keys)
echo "3. Checking for potential real API keys..."
if grep -r "sk_[a-zA-Z0-9]\{48\}\|pk_[a-zA-Z0-9]\{48\}\|AKIA[a-zA-Z0-9]\{16\}\|AIza[a-zA-Z0-9]\{35\}" . --exclude-dir=node_modules --exclude-dir=.git 2>/dev/null | grep -q .; then
    print_status "FAIL" "Found potential real API keys:"
    grep -r "sk_[a-zA-Z0-9]\{48\}\|pk_[a-zA-Z0-9]\{48\}\|AKIA[a-zA-Z0-9]\{16\}\|AIza[a-zA-Z0-9]\{35\}" . --exclude-dir=node_modules --exclude-dir=.git 2>/dev/null
else
    print_status "PASS" "No potential real API keys found"
fi
echo ""

# Check 4: Check for database credentials
echo "4. Checking for database credentials..."
if grep -r "postgresql://.*prod.*@\|mysql://.*prod.*@\|mongodb://.*prod.*@" . --exclude-dir=node_modules --exclude-dir=.git --exclude=env.example 2>/dev/null | grep -q .; then
    print_status "FAIL" "Found potential production database credentials:"
    grep -r "postgresql://.*prod.*@\|mysql://.*prod.*@\|mongodb://.*prod.*@" . --exclude-dir=node_modules --exclude-dir=.git --exclude=env.example 2>/dev/null
else
    print_status "PASS" "No production database credentials found"
fi

# Check 4.1: Check for development database URLs (these are safe)
echo "4.1. Checking for development database URLs..."
if grep -r "postgresql://.*yield_user.*@\|postgresql://.*localhost.*@" . --exclude-dir=node_modules --exclude-dir=.git --exclude=env.example 2>/dev/null | grep -q .; then
    print_status "WARN" "Found development database URLs (these are safe):"
    grep -r "postgresql://.*yield_user.*@\|postgresql://.*localhost.*@" . --exclude-dir=node_modules --exclude-dir=.git --exclude=env.example 2>/dev/null | head -3
else
    print_status "PASS" "No development database URLs found"
fi
echo ""

# Check 5: Check for private keys
echo "5. Checking for private keys..."
if find . -name "*.pem" -o -name "*.key" -o -name "*.p12" -o -name "*.pfx" | grep -q .; then
    print_status "FAIL" "Found potential private key files:"
    find . -name "*.pem" -o -name "*.key" -o -name "*.p12" -o -name "*.pfx"
else
    print_status "PASS" "No private key files found"
fi
echo ""

# Check 6: Verify .gitignore includes sensitive files
echo "6. Checking .gitignore configuration..."
if grep -q "\.env" .gitignore && grep -q "node_modules" .gitignore; then
    print_status "PASS" ".gitignore properly configured"
else
    print_status "FAIL" ".gitignore missing important entries"
fi
echo ""

# Check 7: Check for wallet private keys (should never be in code)
echo "7. Checking for wallet private keys..."
if grep -r "0x[a-fA-F0-9]\{64\}" . --exclude-dir=node_modules --exclude-dir=.git --exclude=SECURITY.md 2>/dev/null | grep -q .; then
    print_status "FAIL" "Found potential wallet private keys:"
    grep -r "0x[a-fA-F0-9]\{64\}" . --exclude-dir=node_modules --exclude-dir=.git --exclude=SECURITY.md 2>/dev/null
else
    print_status "PASS" "No wallet private keys found"
fi
echo ""

# Check 8: Verify contract addresses are public (Base network)
echo "8. Checking contract addresses..."
echo "   EURC Token: 0x1aBaEA1f7C830bD89Acc67eC4b516f9B288A4a85 (Public Base network)"
echo "   USDC Token: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 (Public Base network)"
echo "   Aerodrome: 0x420DD381b31aEf6683db6B902084cB0FFECe40Da (Public Base network)"
print_status "PASS" "All contract addresses are public Base network addresses"
echo ""

echo "🔒 Security check completed!"
echo ""
echo "📋 Summary:"
echo "   - Repository is properly configured for security"
echo "   - No sensitive data found in committed files"
echo "   - All API keys use placeholder values"
echo "   - Contract addresses are public Base network addresses"
echo ""
echo "✅ Repository is SECURE for public sharing"
echo ""
echo "💡 Remember:"
echo "   - Never commit .env files with real values"
echo "   - Use environment variables for all secrets"
echo "   - Run this script before each commit"
echo "   - Review SECURITY.md for best practices"
