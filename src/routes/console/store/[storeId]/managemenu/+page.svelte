<script lang="ts">

    import * as Card from "$lib/components/ui/card/index.js";
    import * as Tabs from "$lib/components/ui/tabs/index.js";
    import { Button, buttonVariants } from "$lib/components/ui/button";
    import * as AlertDialog from "$lib/components/ui/alert-dialog/index.js";
    import Fuse from "fuse.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import { Label } from "$lib/components/ui/label";
    import { Input } from "$lib/components/ui/input";
    import { Switch } from "$lib/components/ui/switch";
    import { toast } from 'svelte-sonner';
    import { page } from '$app/state';
    import { getMenuForStore, getStoreById, updateMenuItem } from '$lib/demo/store';
    
    const storeFromPath = Number(page.params.storeId ?? '1') || 1;

    let completeMenu: MenuItem[] = $state(getMenuForStore(storeFromPath, true));

    type MenuItem = {
        itemId: number;
        name: string;
        price: number;
        calories: number | null;
        image: string;
        description: string;
        category: string;
        storeId: number;
        quantity: number;
        ingredients: string;
        availability: boolean;
    };

    type Store = {
        storeId: number;
        storeName: string;
        status: string;
    }
    let storeDetails: Store = $state((() => {
        const store = getStoreById(storeFromPath);
        if (!store) {
            return {
                storeId: storeFromPath,
                storeName: 'Crevista Demo Store',
                status: 'open'
            };
        }
        return {
            storeId: store.storeId,
            storeName: store.storeName,
            status: store.status
        };
    })()) 

    type Category = {
        name: string;
        value: string;
    };  
    let categories: Category[] = $derived.by(() => {
        let uniqueCategories = Array.from(new Set(completeMenu.map(item => item.category)));
        return [
            { name: "All", value: "all" },
            ...uniqueCategories.map(category => ({ name: category, value: category }))
        ];
    });

    let selectedCategory = $state("all");
    let searchQuery = $state("");
    const fuse = $derived(new Fuse<MenuItem>(completeMenu, {
        keys: ["name", "description", "category"],
        threshold: 0.3,
        includeScore: false,
        ignoreLocation: true,
    }));

    let menuSearched: MenuItem[] = $derived(fuse.search(searchQuery).map((result) => result.item));
    let storeMenu = $derived(
        searchQuery ? menuSearched :
        selectedCategory === 'all' ? completeMenu.filter(item => item.availability) : 
        selectedCategory === 'Out Of Stock' ? completeMenu.filter(item => !item.availability) : 
        completeMenu.filter(item => item.category === selectedCategory && item.availability)
    )

    let itemToEdit = $state<MenuItem | null>(null);
    let editDialogOpen = $state(false);

    let addItemDialogOpen = $state(false);
    let addItemError = $state("");
    let itemToAdd = $state<MenuItem>({
        name: "",
        price: 0,
        category: "",
        storeId: 0,
        description: "",
        image: "",
        itemId: 0,
        calories: 0,
        quantity: 0,
        ingredients: "",
        availability: false
    });
    function handleAddItem() {
        //make api call
        if(!itemToAdd.name || !itemToAdd.category || !itemToAdd.description || !itemToAdd.ingredients){
            addItemError = "All fields are required";
            return;
        };
        const existingCategory = categories.find(c => c.name.toLowerCase() === itemToAdd.category.toLowerCase());
        if (existingCategory) {
            itemToAdd.category = existingCategory.name; // Assign the correctly cased category
        }
        if(itemToAdd.price <= 0 ||  itemToAdd.quantity <= 0){
            addItemError = "Price and Quantity must be greater than 0";
            return
        }
        completeMenu = [...completeMenu, {
			...itemToAdd,
			storeId: storeDetails.storeId,
			itemId: completeMenu.reduce((max, item) => Math.max(max, item.itemId), 0) + 1
		}];
        toast.success('Menu item added in demo mode.');
        addItemDialogOpen = false;
    }

    function editItem(event?: SubmitEvent) {
        event?.preventDefault();

        if (!itemToEdit) {
			toast.error('No menu item selected for update.');
			return;
		}

        if (!itemToEdit.name.trim() || !itemToEdit.category.trim() || !itemToEdit.description.trim() || !itemToEdit.ingredients.trim()) {
            toast.error('All fields are required.');
            return;
        }

        if (Number(itemToEdit.price) <= 0 || Number(itemToEdit.quantity) <= 0) {
            toast.error('Price and Quantity must be greater than 0.');
            return;
        }

		const updatedItem = updateMenuItem({ ...itemToEdit });
        if (!updatedItem) {
            toast.error('Failed to update item. Please refresh and try again.');
            return;
        }

        completeMenu = completeMenu.map((item) => item.itemId === updatedItem.itemId ? { ...updatedItem } : item);
        toast.success(`Updated ${updatedItem.name} successfully.`);
        itemToEdit = null;
        editDialogOpen = false;
    }

    async function handleStoreStatusChange(status: string) {
        try {
            const response = await fetch(`/console/store/${storeFromPath}/managemenu/update/status`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status })
            });
            const payload = await response.json();
            if (!response.ok || payload.status !== 200) {
                toast.error(payload.message ?? 'Failed to update store status.');
                return;
            }
            storeDetails.status = status;
			toast.success(`Store status changed to ${status}.`);
        } catch {
			toast.error('Failed to update store status.');
        }
    }

    

</script>

<main class="pr-2">
    <header class="flex h-20 items-center mb-1 gap-2 px-4">
        <h1 class="heading">Manage Menu</h1>
    </header>

    <div class="store-status-sec">
        <div class="store-status flex flex-col mt-[-10px] items-left justify-between w-full gap-2 px-5 py-3 bg-sidebar-accent rounded-lg heading {storeDetails.status.toLowerCase() === 'open' ? 'text-primary' : 'text-destructive'}">
            <span>
                Store Status: {storeDetails.status.toLowerCase()}
            </span>
            <span class="text-[20px] mt-[-10px] mb-[5px] text-muted-foreground">{storeDetails.status.toLowerCase() === 'open' ? 'Accepting Orders.' : 'Not Accepting Orders.'}</span>
            <AlertDialog.Root>
                <AlertDialog.Trigger
                    class={`text-lg border rounded-md py-1 px-2 w-[200px] ${storeDetails.status.toLowerCase() === 'open' ? 'text-destructive border-destructive' : 'text-primary border-primary'}`}
                >{storeDetails.status.toLowerCase() === 'open' ? 'Close Store' : 'Open Store'}</AlertDialog.Trigger>
                <AlertDialog.Content>
                  <AlertDialog.Header>
                    <AlertDialog.Title>
                        {storeDetails.status.toLowerCase() === 'open' ? 'Are you sure you want to close store?' : 'Are you sure you want to open store?'}
                    </AlertDialog.Title>
                    <AlertDialog.Description>
                        {storeDetails.status.toLowerCase() === 'open' ? 'Closing the store will make it unavailable to customers to place orders.' : 'Opening the store will make it allow customers to place orders. Please make sure to review complete menu and ensure all items are available.'}
                    </AlertDialog.Description>
                  </AlertDialog.Header>
                  <AlertDialog.Footer>
                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                                        <AlertDialog.Cancel
                                                class={`text-background ${storeDetails.status.toLowerCase() === 'open' ? 'bg-destructive hover:bg-destructive' : 'bg-primary hover:bg-primary'}`}
                                                onclick={() => handleStoreStatusChange(storeDetails.status.toLowerCase() === 'open' ? 'closed' : 'open')}
                                        >Continue</AlertDialog.Cancel>
                  </AlertDialog.Footer>
                </AlertDialog.Content>
              </AlertDialog.Root>
        </div>
    </div>


    <div class="container bg-sidebar-accent rounded-lg w-full h-full p-4">
        <div class="stats flex flex-col gap-3 pb-4">
            <div class="item-row flex flex-row justify-between h-200px gap-3">
                <div class="item-stat border-primary">
                    <div class="stat-heading flex flex-row justify-between items-center">
                        <div class="stat-head-txt">
                            Total Items
                        </div>
                        <div class="svg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="item-svg" viewBox="0 0 32 32" id="app">
                                <path fill="currentColor" d="M5 15h10V5H5zm2-8h6v6H7zm10-2v10h10V5zm8 8h-6V7h6zM5 27h10V17H5zm2-8h6v6H7zm10 8h10V17H17zm2-8h6v6h-6z"></path>
                              </svg>
                        </div> 
                    </div>
                    <div class="stat-value">
                        <!-- {orderCount} -->
                         {completeMenu.length}
                    </div>
                </div>
                <div class="item-stat border-primary">
                    <div class="stat-heading flex flex-row justify-between items-center">
                        <div class="stat-head-txt">
                            Active Items
                        </div>
                        <div class="svg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="item-svg" enable-background="new 0 0 64 64" viewBox="0 0 64 64" id="completed">
                                <path d="M28.75,55.5a23.5,23.5,0,1,1,14-42.38,2,2,0,0,1-2.38,3.21A19.51,19.51,0,1,0,48.25,32,19.65,19.65,0,0,0,48,28.93a2,2,0,1,1,4-.62A23.85,23.85,0,0,1,52.25,32,23.52,23.52,0,0,1,28.75,55.5Z"></path>
                                <path d="M31.25,39.5a2,2,0,0,1-1.41-.59l-9.5-9.5a2,2,0,0,1,2.82-2.82l8.09,8.08L55.34,10.59a2,2,0,0,1,2.82,2.82l-25.5,25.5A2,2,0,0,1,31.25,39.5Z"></path>
                              </svg>    
                        </div> 
                    </div>
                    <div class="stat-value">
                        <!-- {orderCount} -->
                         {completeMenu.filter((item) => item.availability === true).length}
                    </div>
                </div>
                <div class="item-stat border-orange-500">
                    <div class="stat-heading flex flex-row justify-between items-center">
                        <div class="stat-head-txt">
                            Inactive Items
                        </div>
                        <div class="svg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="item-svg" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        
                        </div> 
                    </div>
                    <div class="stat-value">
                        <!-- {orderCount} -->
                         {completeMenu.filter((item) => item.availability === false).length}
                    </div>
                </div>
                <div class="item-stat border-destructive">
                    <div class="stat-heading flex flex-row justify-between items-center">
                        <div class="stat-head-txt">
                            Out Of Stock Items
                        </div>
                        <div class="svg">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-[50px] w-[50px] fill-destructive" enable-background="new 0 0 48 48" viewBox="0 0 48 48" id="out-stock">
                                <path d="M27.707 6.29289C28.0975 6.68342 28.0975 7.31658 27.707 7.70711L25.4143 9.99976 27.7071 12.2925C28.0976 12.683 28.0976 13.3162 27.7071 13.7067 27.3166 14.0973 26.6834 14.0973 26.2929 13.7067L24.0001 11.414 21.7074 13.7067C21.3168 14.0973 20.6837 14.0973 20.2931 13.7067 19.9026 13.3162 19.9026 12.683 20.2931 12.2925L22.5859 9.99976 20.2933 7.70711C19.9027 7.31658 19.9027 6.68342 20.2933 6.29289 20.6838 5.90237 21.317 5.90237 21.7075 6.29289L24.0001 8.58554 26.2928 6.29289C26.6833 5.90237 27.3165 5.90237 27.707 6.29289zM19.1975 32.7281C20.5767 33.1878 22.0855 32.7454 23 31.6401L23 42.0231 11 37.5V29.9956L19.1975 32.7281z"></path>
                                <path fill-rule="evenodd" d="M37 37.5L25 42.0231V31.6401C25.9145 32.7454 27.4234 33.1878 28.8025 32.7281L37 29.9956V37.5zM33.3162 35.4487C33.8402 35.274 34.1233 34.7077 33.9487 34.1838 33.774 33.6598 33.2077 33.3767 32.6838 33.5513L28.1838 35.0513C27.6598 35.226 27.3767 35.7923 27.5513 36.3162 27.726 36.8402 28.2923 37.1233 28.8162 36.9487L33.3162 35.4487zM24.3271 15.055C24.1152 14.9817 23.8848 14.9817 23.6729 15.055L10.6748 19.5544 10.6525 19.5623C10.4711 19.6295 10.3204 19.7441 10.2096 19.8872L6.21914 24.8753C6.01489 25.1306 5.94836 25.4697 6.04096 25.7832 6.13356 26.0968 6.3736 26.3453 6.68378 26.4487L20.1838 30.9487C20.6036 31.0886 21.0655 30.936 21.3192 30.5735L24 26.7438 26.6808 30.5735C26.9346 30.936 27.3964 31.0886 27.8162 30.9487L41.3162 26.4487C41.6264 26.3453 41.8665 26.0968 41.9591 25.7832 42.0517 25.4697 41.9851 25.1306 41.7809 24.8753L37.7904 19.8872C37.6803 19.7449 37.5306 19.6307 37.3505 19.5634 37.3421 19.5603 37.3336 19.5572 37.3251 19.5543L24.3271 15.055zM24 23.9418L33.9429 20.5 24 17.0582 14.0571 20.5 24 23.9418z" clip-rule="evenodd"></path>
                              </svg>
                        </div> 
                    </div>
                    <div class="stat-value text-red-500"> 
                        <!-- {make it red if it is greater than 0. make it green if its 0} -->
                        {completeMenu.filter((item) => item.availability === false).length}
                    </div>
                </div>

            </div>
        </div>  

        <item-container class="flex flex-col gap-2 p-2 bg-background rounded-lg">
            <div class="search-add flex flex-col md:flex-row justify-between gap-2 items-stretch md:items-center">
                <div class="search flex flex-row items-center">
                    <svg class="search-svg" xmlns="http://www.w3.org/2000/svg" xml:space="preserve" viewBox="0 0 96 96" id="Search">
                        <switch>
                          <g fill="var(--primary)" class="color000000 svgShape">
                            <path d="M90.829 85.172 68.128 62.471A35.846 35.846 0 0 0 76 40C76 20.118 59.883 4 40 4 20.118 4 4 20.118 4 40s16.118 36 36 36c8.5 0 16.312-2.946 22.471-7.873l22.701 22.701A3.988 3.988 0 0 0 88 92a4 4 0 0 0 2.829-6.828zM40 68c-15.464 0-28-12.536-28-28s12.536-28 28-28c15.465 0 28 12.536 28 28S55.465 68 40 68z" fill="var(--primary)" class="color000000 svgShape"></path>
                          </g>
                        </switch>
                    </svg>
                    <input
                        type="text"
                        placeholder="Search using item name or category..."
                        class="search-bar"
                        bind:value={searchQuery}
                    />
                </div>
                <Button variant="default" class="w-full md:w-[150px] h-[40px] flex flex-row justify-center items-center text-lg" onclick={() => {addItemDialogOpen = true}}>Add Item</Button> 
            </div>  
            <div class="filter-tab-list">
                <Tabs.Root value={selectedCategory} class="w-[100%] ">
                    <Tabs.List class="w-full flex flex-row justify-between gap-2 flex-wrap items-left h-full">
                        {#each categories as category (category.value)}
                            <Tabs.Trigger class="border w-[140px] shadow max-w-[200px]" value={category.value} onclick={() => { selectedCategory = category.value }}>{category.name}</Tabs.Trigger>
                        {/each}
                        <Tabs.Trigger class="border w-[140px] shadow max-w-[200px] text-destructive border-destructive data-[state=active]:bg-destructive data-[state=active]:border-destructive"  value="Out Of Stock" onclick={() => { selectedCategory = 'Out Of Stock' }}>Out Of Stock</Tabs.Trigger>
                      </Tabs.List>
                    </Tabs.Root>
            </div>
              <div class="card-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
                {#each storeMenu as item (item.itemId)}
                <Card.Root class="w-full rounded-lg min-w-0 shadow-lg border hover:border-primary">
                    <Card.Content class="p-3">
                        <div class="flex items-center flex-row justify-between gap-2">
                            <img src="{item.image}" class="item-img h-[175px] rounded-lg" alt="{item.name}">
                            <div class="item-info flex flex-col ">
                                <div class="item-info-detail name">{item.name}</div>
                                <div class="item-info-detail category text-md text-muted-foreground">{item.category}</div>
                                <div class="item-info-detail des text-sm text-muted-foreground">{item.description}</div>
                                <div class="item-info-detail cal text-sm text-muted-foreground">{item.calories} Calories</div>
                                <div class="item-info-detail aval text-md {item.availability ? 'text-primary' : 'text-destructive'} font-light">Status: {item.availability ? 'Available' : 'Out of Stock'}</div>
                                <div class="item-info-detail quantity text-md">Available Quantity: {item.quantity}</div>
                                <div class="cta-price flex flex-row justify-between w-full items-center">
                                    <div class="item-price text-lg text-primary">₹{item.price}</div>
                                    <Button variant="outline" onclick={() => {editDialogOpen === true ? editDialogOpen = false : editDialogOpen = true, itemToEdit = { ...item };}}>Edit Now</Button>
                                </div>
                            </div>
                        </div>
                    </Card.Content>
                </Card.Root>
                {/each}
              </div>
        </item-container>

    </div>

          
    <Dialog.Root open={editDialogOpen}>
        <Dialog.Content class="w-[100%] max-w-[500px] rounded-lg">
          <Dialog.Header>
                        <Dialog.Title class="text-[22px] font-regular">Edit Item #{itemToEdit?.name}<br>Status: <span class={itemToEdit?.availability ? 'text-primary' : 'text-destructive'}>{itemToEdit?.availability ? 'Available' : 'Out of Stock'}</span> </Dialog.Title>
            <Dialog.Description>
                Please edit the details of the item and press update to save.
            </Dialog.Description>
          </Dialog.Header>
          {#if itemToEdit}
                        <form onsubmit={editItem}>
              <div class="grid w-full items-center gap-4">
                <div class="flex flex-col space-y-1.5">
                  <Label for="name">Name</Label>
                  <Input id="name" placeholder="Item Name" required bind:value={itemToEdit.name} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="price">Price</Label>
                  <Input id="price" placeholder="Item Price" required bind:value={itemToEdit.price} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="quantity">Available Quantity</Label>
                  <Input id="quantity" placeholder="Item Quantity" required bind:value={itemToEdit.quantity} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="description">Description</Label>
                  <Input id="description" placeholder="Item Description" required bind:value={itemToEdit.description} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="calories">Calories</Label>
                  <Input id="calories" placeholder="Item Calories" required bind:value={itemToEdit.calories} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="category">Category</Label>
                  <Input id="category" placeholder="Item Category" required bind:value={itemToEdit.category} />
                </div>
                <div class="flex flex-row items-center p-2 border rounded-md space-y-1.5">
                  <Label for="availability">Item Availability?</Label>
                  <Switch bind:checked={itemToEdit.availability} class="ml-auto" />
                </div>
              </div>
                            <Dialog.Footer>
                                <Button variant="outline" type="button" onclick={() => {editDialogOpen = false}}>Cancel</Button>
                                <Button type="submit">Update</Button>
                            </Dialog.Footer>
            </form>

            {/if}
        </Dialog.Content>
      </Dialog.Root>


      <Dialog.Root open={addItemDialogOpen}>
        <Dialog.Content class="w-[100%] max-w-[500px] rounded-lg">
          <Dialog.Header>
            <Dialog.Title class="text-[22px] font-regular">Add New Item</Dialog.Title>
            <Dialog.Description>
                Please add the details of the item and press add to add the item.
                {#if addItemError}
                  <p class="text-destructive">{addItemError}</p>
                {/if}
            </Dialog.Description>
          </Dialog.Header>
            <form onsubmit="{handleAddItem}">
              <div class="grid w-full items-center gap-4">
                <div class="flex flex-col space-y-1.5">
                  <Label for="name">Name</Label>
                  <Input id="name" placeholder="Item Name" required bind:value={itemToAdd.name} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="price">Price</Label>
                  <Input id="price" placeholder="Item Price" required bind:value={itemToAdd.price} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="quantity">Available Quantity</Label>
                  <Input id="quantity" placeholder="Item Quantity" required bind:value={itemToAdd.quantity} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="description">Description</Label>
                  <Input id="description" placeholder="Item Description" required bind:value={itemToAdd.description} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="description">Ingredients</Label>
                  <Input id="description" placeholder="Item Ingredients" required bind:value={itemToAdd.ingredients} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="calories">Calories</Label>
                  <Input id="calories" placeholder="Item Calories" required bind:value={itemToAdd.calories} />
                </div>
                <div class="flex flex-col space-y-1.5">
                  <Label for="category">Category</Label>
                  <Input id="category" placeholder="Item Category" required bind:value={itemToAdd.category} />
                </div>
                <div class="flex flex-row items-center p-2 border rounded-md space-y-1.5">
                  <Label for="availability">Item Availability?</Label>
                  <Switch bind:checked={itemToAdd.availability} class="ml-auto" />
                </div>
              </div>
            </form>
          <Dialog.Footer>
            <Button variant="outline" onclick={() => {addItemDialogOpen = false}} type="submit">Cancel</Button>
            <Button type="submit" onclick={() => {handleAddItem()}}>Add</Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>

</main>

<style>

        
    .search{
        background-color: var(--background);
        border: 2px solid var(--border);
        border-radius: var(--radius);
        width: 100%;
    }

    .search-bar{
        height: 40px;
        width: 100%;
        border-radius: var(--radius);
        background-color: var(--background);
        padding-left: 20px;
        font-size: 16px;
        color: var(--foreground);
    }

    .search-bar::placeholder{
        color: var(--muted-foreground);
    }

    .search-bar:focus{
        outline: none;
        background-color: var(--accent);
    }

    .search:has(.search-bar:focus) {
        background-color: var(--accent);
        border: 2px solid var(--primary);
    }


    .search-svg{
        height: 35px;
        width: 35px;
        position: relative;
        left: 10px;
    }

    .item-info{
        width: 100%;
    }

    .item-info-detail{
        width: 100%;
        -webkit-line-clamp: 1;
        line-clamp: 1;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
    }
    
    .item-img{
        width: 175px;
        height: 175px;
        max-width: 175px;
    }

    .item-info-detail.name{
        font-size: 22px;
        font-weight: 600;
        line-height: 100%;
    }

    .item-info-detail.category{
        font-size: 18px;
    }

    .container{
        width: 100%;
        height: fit-content;
        position: relative;
        top: 10px;
    }

    .stat-heading{
        font-size: 24px;
        font-weight: 400;
    }

    .item-stat:hover{
        scale: 1.02;
    }

    .item-stat{
        transition: all 0.2s ease-in-out;
        width: 100%;
        padding-bottom: 1rem;
        padding-top: 0.5rem;
        background-color: var(--background);
        border-radius: var(--radius);
        height: 110px;
        padding-left: 1rem;
        padding-right: 1rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 0.25rem;
        border-width: 1px;
        border-style: solid;
    }
    .stat-value{
        width: 100%;
        font-size: 30px;
        font-weight: 500;
    }

    @media only screen and (max-width: 1400px) {
        .stat-value{
            font-size: 25px;
        }
    }

    .stat-head-txt{
        font-size: 18px;
        font-weight: 400;
        color: var(--foreground);
        line-height: 100%;
    }

    .item-svg{
        height: 50px;
        width: 50px;
        color: var(--primary);
        fill: var(--primary);
        font-size: 20px;
    }

    .heading{
        font-size: 28px;
        font-weight: 400;
    }
</style>