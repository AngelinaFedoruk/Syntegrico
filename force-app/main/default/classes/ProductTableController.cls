public with sharing class ProductTableController {

    @AuraEnabled(cacheable = true)
    public static List<ProductTable__c> getProducts() {
        return [
            SELECT Id,
                   Name,
                   Amount__c,
                   Price__c,
                   ProductType__c,
                   ReleaseDate__c,
                   Available__c
            FROM ProductTable__c
            ORDER BY AddedDate__c DESC
        ];
    }

    @AuraEnabled
    public static void createProduct(ProductTable__c product) {
        insert product;
    }

    @AuraEnabled
    public static void updateProduct(ProductTable__c product) {
        update product;
    }

    @AuraEnabled
    public static void deleteProductTable(Id productId) {
        delete [SELECT Id FROM ProductTable__c WHERE Id = :productId];
    }
}
