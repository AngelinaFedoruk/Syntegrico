trigger ProductTableTrigger on ProductTable__c (before insert, before update) {
     if (Trigger.isBefore) {
        if (Trigger.isInsert || Trigger.isUpdate) {
            ProductTableTriggerHelper.handleBefore(Trigger.new, Trigger.isInsert);
        }
    }
}