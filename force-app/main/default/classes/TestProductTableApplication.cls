@IsTest
public with sharing class TestProductTableApplication {

    private static ProductTable__c createTestProduct() {
        ProductTable__c p = new ProductTable__c(
            Name = 'Test Product',
            Amount__c = 10,
            Price__c = 99,
            ProductType__c = 'Electronics',
            ReleaseDate__c = Date.today(),
            Available__c = true
        );
        insert p;
        return p;
    }

    @IsTest
    static void testGetProducts() {
        createTestProduct();

        Test.startTest();
        List<ProductTable__c> products =
            ProductTableController.getProducts();
        Test.stopTest();

        System.assert(products.size() > 0);
    }

    @IsTest
    static void testCreateProduct() {
        ProductTable__c p = new ProductTable__c(
            Name = 'New Product',
            Amount__c = 5,
            Price__c = 50,
            ProductType__c = 'Food',
            ReleaseDate__c = Date.today(),
            Available__c = false
        );

        Test.startTest();
        ProductTableController.createProduct(p);
        Test.stopTest();

        ProductTable__c inserted =
            [SELECT Name FROM ProductTable__c WHERE Name = 'New Product'];

        System.assertEquals('New Product', inserted.Name);
    }

    @IsTest
    static void testUpdateProduct() {
        ProductTable__c p = createTestProduct();
        p.Price__c = 150;

        Test.startTest();
        ProductTableController.updateProduct(p);
        Test.stopTest();

        ProductTable__c updated =
            [SELECT Price__c FROM ProductTable__c WHERE Id = :p.Id];

        System.assertEquals(150, updated.Price__c);
    }

    @IsTest
    static void testDeleteProduct() {
        ProductTable__c p = createTestProduct();

        Test.startTest();
        ProductTableController.deleteProductTable(p.Id);
        Test.stopTest();

        Integer countProducts =
            [SELECT COUNT() FROM ProductTable__c WHERE Id = :p.Id];

        System.assertEquals(0, countProducts);
    }
}
