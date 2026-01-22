#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class AlbanianRepairShopTester:
    def __init__(self, base_url="https://teleservis.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.customer_id = None
        self.sale_id = None
        self.inventory_id = None
        self.repair_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json() if response.text else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"   Response: {response.text}")
                except:
                    pass

            return success, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health endpoints"""
        print("\n=== HEALTH CHECK TESTS ===")
        self.run_test("Root endpoint", "GET", "", 200)
        self.run_test("Health check", "GET", "health", 200)

    def test_auth(self):
        """Test authentication"""
        print("\n=== AUTHENTICATION TESTS ===")
        
        # Test login with correct credentials
        success, response = self.run_test(
            "Login with admin credentials",
            "POST",
            "auth/login",
            200,
            data={"username": "admin", "password": "servisi11@S"}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token obtained: {self.token[:20]}...")
        
        # Test login with wrong credentials
        self.run_test(
            "Login with wrong credentials",
            "POST",
            "auth/login",
            401,
            data={"username": "admin", "password": "wrong"}
        )
        
        # Test /me endpoint
        if self.token:
            self.run_test("Get current user", "GET", "auth/me", 200)

    def test_customers(self):
        """Test customer management"""
        print("\n=== CUSTOMER TESTS ===")
        
        # Create customer
        success, response = self.run_test(
            "Create customer",
            "POST",
            "customers",
            200,
            data={
                "name": "Test Klient",
                "phone": "+355 69 123 4567",
                "email": "test@example.com",
                "notes": "Test customer for API testing"
            }
        )
        if success and 'id' in response:
            self.customer_id = response['id']
            print(f"   Customer ID: {self.customer_id}")
        
        # Get all customers
        self.run_test("Get all customers", "GET", "customers", 200)
        
        # Get specific customer
        if self.customer_id:
            self.run_test(f"Get customer by ID", "GET", f"customers/{self.customer_id}", 200)
        
        # Search customers
        self.run_test("Search customers", "GET", "customers", 200, params={"search": "Test"})

    def test_inventory(self):
        """Test inventory management"""
        print("\n=== INVENTORY TESTS ===")
        
        # Create inventory item
        success, response = self.run_test(
            "Create inventory item",
            "POST",
            "inventory",
            200,
            data={
                "name": "Test Ekran iPhone 12",
                "category": "ekrane",
                "quantity": 10,
                "buy_price": 50.00,
                "sell_price": 80.00,
                "description": "Test screen for API testing"
            }
        )
        if success and 'id' in response:
            self.inventory_id = response['id']
            print(f"   Inventory ID: {self.inventory_id}")
        
        # Get all inventory
        self.run_test("Get all inventory", "GET", "inventory", 200)
        
        # Get inventory by category
        self.run_test("Get inventory by category", "GET", "inventory", 200, params={"category": "ekrane"})
        
        # Get low stock items
        self.run_test("Get low stock items", "GET", "inventory", 200, params={"low_stock": True})
        
        # Update inventory item
        if self.inventory_id:
            self.run_test(
                "Update inventory item",
                "PUT",
                f"inventory/{self.inventory_id}",
                200,
                data={"quantity": 15, "sell_price": 85.00}
            )

    def test_sales(self):
        """Test sales management"""
        print("\n=== SALES TESTS ===")
        
        # Create sale
        success, response = self.run_test(
            "Create sale",
            "POST",
            "sales",
            200,
            data={
                "description": "Test riparim ekrani",
                "category": "riparim",
                "amount": 75.00,
                "notes": "Test sale for API testing"
            }
        )
        if success and 'id' in response:
            self.sale_id = response['id']
            print(f"   Sale ID: {self.sale_id}")
        
        # Get all sales
        self.run_test("Get all sales", "GET", "sales", 200)
        
        # Get sales by category
        self.run_test("Get sales by category", "GET", "sales", 200, params={"category": "riparim"})
        
        # Get sales by date
        today = datetime.now().strftime("%Y-%m-%d")
        self.run_test("Get sales by date", "GET", "sales", 200, params={"date": today})

    def test_repairs(self):
        """Test repair management"""
        print("\n=== REPAIR TESTS ===")
        
        if not self.customer_id:
            print("⚠️  Skipping repair tests - no customer ID available")
            return
        
        # Create repair
        success, response = self.run_test(
            "Create repair",
            "POST",
            "repairs",
            200,
            data={
                "customer_id": self.customer_id,
                "device_type": "smartphone",
                "device_model": "iPhone 12 Pro",
                "problem_description": "Ekrani i thyer",
                "estimated_cost": 80.00
            }
        )
        if success and 'id' in response:
            self.repair_id = response['id']
            print(f"   Repair ID: {self.repair_id}")
        
        # Get all repairs
        self.run_test("Get all repairs", "GET", "repairs", 200)
        
        # Get repairs by status
        self.run_test("Get repairs by status", "GET", "repairs", 200, params={"status": "ne_pritje"})
        
        # Update repair
        if self.repair_id:
            self.run_test(
                "Update repair status",
                "PUT",
                f"repairs/{self.repair_id}",
                200,
                data={"status": "ne_progress", "notes": "Filluar riparimi"}
            )

    def test_stats(self):
        """Test statistics endpoints"""
        print("\n=== STATISTICS TESTS ===")
        
        # Dashboard stats
        self.run_test("Get dashboard stats", "GET", "stats/dashboard", 200)
        
        # Sales by category
        self.run_test("Get sales by category", "GET", "stats/sales-by-category", 200)
        self.run_test("Get weekly sales by category", "GET", "stats/sales-by-category", 200, params={"period": "week"})
        
        # Daily sales stats
        self.run_test("Get daily sales stats", "GET", "stats/daily-sales", 200)
        self.run_test("Get 30-day sales stats", "GET", "stats/daily-sales", 200, params={"days": 30})

    def cleanup(self):
        """Clean up test data"""
        print("\n=== CLEANUP ===")
        
        # Delete test data in reverse order
        if self.repair_id:
            self.run_test("Delete test repair", "DELETE", f"repairs/{self.repair_id}", 200)
        
        if self.sale_id:
            self.run_test("Delete test sale", "DELETE", f"sales/{self.sale_id}", 200)
        
        if self.inventory_id:
            self.run_test("Delete test inventory", "DELETE", f"inventory/{self.inventory_id}", 200)
        
        if self.customer_id:
            self.run_test("Delete test customer", "DELETE", f"customers/{self.customer_id}", 200)

def main():
    print("🏪 Albanian Mobile Repair Shop API Testing")
    print("=" * 50)
    
    tester = AlbanianRepairShopTester()
    
    try:
        # Run all tests
        tester.test_health_check()
        tester.test_auth()
        
        if not tester.token:
            print("\n❌ Authentication failed - cannot continue with other tests")
            return 1
        
        tester.test_customers()
        tester.test_inventory()
        tester.test_sales()
        tester.test_repairs()
        tester.test_stats()
        
        # Cleanup
        tester.cleanup()
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n\n💥 Unexpected error: {str(e)}")
        return 1
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 FINAL RESULTS:")
    print(f"   Tests run: {tester.tests_run}")
    print(f"   Tests passed: {tester.tests_passed}")
    print(f"   Success rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())