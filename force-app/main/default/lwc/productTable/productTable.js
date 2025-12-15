// productTable.js
import { LightningElement, wire, track } from 'lwc';
import getProducts from '@salesforce/apex/ProductTableController.getProducts';
import createProduct from '@salesforce/apex/ProductTableController.createProduct';
import updateProduct from '@salesforce/apex/ProductTableController.updateProduct';
import deleteProductTable from '@salesforce/apex/ProductTableController.deleteProductTable';
import { refreshApex } from '@salesforce/apex';

export default class ProductTable extends LightningElement {

    @track allProducts = [];     
    @track products = [];       
    searchKey = '';

    wiredResult;
    isLoading = false;

    recordsPerPage = 10;
    currentPage = 1;

    editingProductId = null;

    sortByField = 'AddedDate__c';
    sortDirection = 'desc';

    @track currentProduct = {
        Name: '',
        Amount__c: null,
        Price__c: null,
        ProductType__c: '',
        ReleaseDate__c: null,
        Available__c: false
    };

    productTypeOptions = [
        { label: 'Electronics', value: 'Electronics' },
        { label: 'Food', value: 'Food' },
        { label: 'Clothing', value: 'Clothing' }
    ];

    @wire(getProducts)
    wiredProducts(result) {
        this.wiredResult = result;

        if (result.data) {
            this.allProducts = result.data.map(p => ({
                ...p,
                availableLabel: p.Available__c ? 'Yes' : 'No'
            }));
            this.applyFilters();
        }
    }

    get actionLabel() {
        return this.editingProductId ? 'Save' : 'Add Product';
    }

    handleSearch(event) {
        this.searchKey = event.target.value.toLowerCase();
        this.currentPage = 1;
        this.applyFilters();
    }

    applyFilters() {
        let filtered = [...this.allProducts];

        if (this.searchKey) {
            filtered = filtered.filter(p =>
                p.Name &&
                p.Name.toLowerCase().includes(this.searchKey)
            );
        }

        this.products = filtered;
        this.sortProducts();
    }

    handleInputChange(event) {
        const { name, type, value, checked } = event.target;
        this.currentProduct[name] = type === 'checkbox' ? checked : value;
    }

    async handleCreate() {
        try {
            this.isLoading = true;
            await createProduct({ product: this.currentProduct });
            this.resetCurrentProduct();
            await refreshApex(this.wiredResult);
        } finally {
            this.isLoading = false;
        }
    }

    handleEdit(event) {
        this.editingProductId = event.target.dataset.id;
        const product = this.products.find(p => p.Id === this.editingProductId);
        this.currentProduct = { ...product };
    }

    async handleSaveEdit() {
        try {
            this.isLoading = true;
            await updateProduct({ product: this.currentProduct });
            this.resetCurrentProduct();
            this.editingProductId = null;
            await refreshApex(this.wiredResult);
        } finally {
            this.isLoading = false;
        }
    }

    handleCancelEdit() {
        this.resetCurrentProduct();
        this.editingProductId = null;
    }

    async handleDelete(event) {
        try {
            this.isLoading = true;
            await deleteProductTable({ productId: event.target.dataset.id });
            await refreshApex(this.wiredResult);
        } finally {
            this.isLoading = false;
        }
    }

    handleSort(event) {
        const field = event.target.dataset.field;

        this.sortDirection =
            this.sortByField === field
                ? this.sortDirection === 'asc' ? 'desc' : 'asc'
                : 'asc';

        this.sortByField = field;
        this.currentPage = 1;
        this.sortProducts();
    }


    sortProducts() {
        const dir = this.sortDirection === 'asc' ? 1 : -1;
        const field = this.sortByField;

        this.products = [...this.products].sort((a, b) => {
            let A = a[field] ?? '';
            let B = b[field] ?? '';

            if (!isNaN(A) && !isNaN(B)) {
                A = Number(A);
                B = Number(B);
            }

            return A > B ? dir : A < B ? -dir : 0;
        });
    }


    get totalPages() {
        return Math.ceil(this.products.length / this.recordsPerPage) || 1;
    }

    get paginatedProducts() {
        const start = (this.currentPage - 1) * this.recordsPerPage;
        return this.products.slice(start, start + this.recordsPerPage);
    }

    handleNextPage() {
        if (this.currentPage < this.totalPages) this.currentPage++;
    }

    handlePrevPage() {
        if (this.currentPage > 1) this.currentPage--;
    }

    get isPrevDisabled() {
        return this.currentPage === 1;
    }

    get isNextDisabled() {
        return this.currentPage === this.totalPages;
    }

    handleRecordsPerPageChange(event) {
        const value = parseInt(event.detail.value, 10);
        if (value > 0) {
            this.recordsPerPage = value;
            this.currentPage = 1;
        }
    }

    resetCurrentProduct() {
        this.currentProduct = {
            Name: '',
            Amount__c: null,
            Price__c: null,
            ProductType__c: '',
            ReleaseDate__c: null,
            Available__c: false
        };
    }

    handleAction() {
        this.editingProductId ? this.handleSaveEdit() : this.handleCreate();
    }
}
