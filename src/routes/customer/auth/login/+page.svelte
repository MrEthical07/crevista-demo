<script lang="ts">
	import { Button, buttonVariants } from "$lib/components/ui/button/index";
	import * as Card from "$lib/components/ui/card/index";
	import { Input } from "$lib/components/ui/input/index";
    import * as InputOTP from "$lib/components/ui/input-otp/index.ts";
	import { Label } from "$lib/components/ui/label/index";
    import { toast } from 'svelte-sonner';
	import { enhance } from '$app/forms';
	import * as Tooltip from "$lib/components/ui/tooltip/index.js";
    let phoneNumber;
    let loginMethod = $state('phoneNumber');
    let showOtp = $state(false)
    let formError:any = $state('')
    let formMsg:any = $state('Enter your mobile number to login to your account')
    let otp = $state('');
</script>
<main class="auth-root">
    <div class="bg-orb orb-left"></div>
    <div class="bg-orb orb-right"></div>
    <div class="bg-grid"></div>
    <div class="container bg-background">
        <div class="brand-lockup py-4">Crevista</div>
        {#if loginMethod === "phoneNumber"}
            <Card.Root class=" mx-auto max-w-sm mt-2 rounded-md shadow-none border-none outline-none">
                <Card.Header>
                    <Card.Title class="text-2xl">Login</Card.Title>
                    <Card.Description>
                        {#if formError}
                            <div class="text-red-500">{formError}</div>
                        {:else}
                            {formMsg}
                        {/if}
                    </Card.Description>
                </Card.Header>
                <Card.Content>
                    <form method="POST" action="?/sendOtp" use:enhance={({ formElement, formData, action, cancel }) => {
                        if(action.search === '?/login') {
                            formData.append('otp', otp);
                        }
                        return async ({result, update}) => {
                            console.log(result);
                           if(result.type === 'success') {
                               showOtp = true
                               formError = ''
                               formMsg = 'Enter the OTP sent to your mobile number'
                               const successData = (result as { data?: { messageText?: string; demoOtp?: string } }).data;
                               if (successData?.messageText) {
                                   const otpSuffix = successData.demoOtp ? ` (Demo OTP: ${successData.demoOtp})` : '';
                                   toast.success(`${successData.messageText}${otpSuffix}`);
                               }
                           }else if(result.type === 'failure') {
                               formError = result.data?.message
                               const errorMessage = typeof result.data?.message === 'string' ? result.data.message : 'Failed to process request';
                               toast.error(errorMessage);
                           }else if(result.type === 'redirect'){
                                toast.success('Logged in successfully.');
                                window.location.href = result.location
                           }
                        }
                    }}>
                        <div class="grid gap-4">
                            <div class="grid gap-2">
                                <Label for="number">Phone Number</Label>
                                <Input value={phoneNumber} id="number" type="text" 
                                inputmode="numeric" 
                                placeholder="97660*****" 
                                name="mobNum"
                                required />
                            </div>
                            {#if showOtp}
                                <div class="grid gap-2">
                                    <div class="flex items-center justify-between">
                                        <Label for="password">OTP</Label>
                                        <button formaction="?/sendOtp" class="ml-auto inline-block text-sm underline">
                                            Resend OTP?
                                        </button>
                                    </div>
                                    <div class="otp-holder w-full flex items-center justify-center">
                                            <InputOTP.Root maxlength={6} bind:value={otp}>
                                                {#snippet children({ cells })}
                                                <InputOTP.Group>
                                                    {#each cells as cell, index (index)}
                                                    <InputOTP.Slot {cell} />
                                                    {/each}
                                                </InputOTP.Group>
                                                {/snippet}
                                            </InputOTP.Root>
                                    </div>
                                </div>
                                <Button formaction="?/login" type="submit" class="w-full">Login</Button>
                            {:else}
                                <Button type="submit" class="w-full">Send OTP</Button>
                            {/if}
                            <Tooltip.Provider>
                                <Tooltip.Root>
                                    <Tooltip.Trigger>
                                        <div  class="cursor-not-allowed w-full {buttonVariants({ variant: 'outline' })}">
                                            Login with Whatsapp Link
                                        </div>
                                    </Tooltip.Trigger>
                                    <Tooltip.Content>
                                        <p>Whatsapp login disabled in demo</p>
                                    </Tooltip.Content>
                                </Tooltip.Root>
                            </Tooltip.Provider>
                        </div>
                    </form>
                </Card.Content>
            </Card.Root>
        {:else}
            <Card.Root class="mx-auto max-w-sm mt-2 rounded-md shadow-none border-none">
                <Card.Header>
                    <Card.Title class="text-2xl">Login</Card.Title>
                    <Card.Description>Enter your mobile number to get login link on Whatsapp</Card.Description>
                </Card.Header>
                <Card.Content>
                                        <form method="POST" action="?/requestLink" use:enhance={() => {
						return async ({ result }) => {
							if (result.type === 'success') {
								const successData = (result as { data?: { messageText?: string } }).data;
								if (successData?.messageText) {
									toast.success(successData.messageText);
								}
                                toast.success('Login link generated. Redirecting to ordering...');
                                window.location.href = '/customer/order/new';
								return;
							}
							if (result.type === 'failure') {
                                const errorMessage = typeof result.data?.message === 'string' ? result.data.message : 'Failed to send login link';
                                toast.error(errorMessage);
								return;
							}
							if (result.type === 'redirect') {
								window.location.href = result.location;
							}
						};
					}}>
					<div class="grid gap-4">
						<div class="grid gap-2">
                                <Label for="number">Phone Number</Label>
							<Input value={phoneNumber} id="number" type="text" 
							inputmode="numeric" 
							pattern="\d{10}" 
							placeholder="97660*****" 
							name="mobNum"
							required />
						</div>
						<Button type="submit" class="w-full">Send Link</Button>
						<Button variant="outline" class="w-full" onclick={() => { loginMethod = "phoneNumber" }}>Login with OTP</Button>
					</div>
				</form>
                </Card.Content>
            </Card.Root>
        {/if}
    </div>
</main>

<style>

    .container{
        border: 1px solid var(--border);
        border-radius: var(--radius);
        width: min(420px, 100%);
        height: fit-content;
        padding: 10px;
        backdrop-filter: blur(4px);
        box-shadow: 0 18px 45px rgba(22, 30, 24, 0.2);
        background: rgba(255, 255, 255, 0.84);
        z-index: 2;
    }

    .auth-root{
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        min-height: 100dvh;
        overflow: hidden;
        width: 100%;
        padding: 40px 14px;
        position: relative;
        background: linear-gradient(160deg, #f7ebd2 0%, #f5f8ef 45%, #e9f3ee 100%);
    }

    .brand-lockup {
        text-align: center;
        font-size: 32px;
        line-height: 1;
        color: var(--primary);
        letter-spacing: 0.03em;
    }

    .bg-orb {
        position: absolute;
        border-radius: 999px;
        filter: blur(4px);
        z-index: 0;
    }

    .orb-left {
        width: 280px;
        height: 280px;
        left: -70px;
        top: -20px;
        background: radial-gradient(circle at 30% 30%, rgba(255, 192, 105, 0.7), rgba(255, 192, 105, 0.05));
    }

    .orb-right {
        width: 260px;
        height: 260px;
        right: -70px;
        bottom: -30px;
        background: radial-gradient(circle at 70% 70%, rgba(70, 144, 112, 0.65), rgba(70, 144, 112, 0.06));
    }

    .bg-grid {
        position: absolute;
        inset: 0;
        background-image:
            linear-gradient(rgba(61, 86, 74, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(61, 86, 74, 0.06) 1px, transparent 1px);
        background-size: 22px 22px;
        z-index: 0;
    }
</style>
