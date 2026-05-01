import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { loginWithOtp, sendDemoOtp, sendLoginLink } from '$lib/demo/store';
import { redirect } from '@sveltejs/kit';


export const load: PageServerLoad = async ({ locals }) => {
    const sessionId = locals.sessionId;
    if (sessionId) {
        throw redirect(302, '/customer/order/new');
    }
 };

 export const actions: Actions = {
    sendOtp: async (event) => {
        const data = await event.request.formData();
        const mobNum = data.get('mobNum');
        if(mobNum?.toString().length !== 10){
            return fail(400, { message: 'Mobile Number is not valid' });
        }
        try{
            const otpRes = sendDemoOtp(mobNum.toString());
            return {
                success: true,
                messageText: otpRes.messageText,
                demoOtp: otpRes.otp
            };
        }catch(err){
            console.log(err);
            return fail(500, { message: 'Failed to generate OTP. Please try again.' });
        }
    },
    requestLink: async (event) => {
        const data = await event.request.formData();
        const mobNum = data.get('mobNum')?.toString() ?? '';
        if(mobNum.length !== 10){
            return fail(400, { message: 'Mobile Number is not valid' });
        }
        try {
            const result = sendLoginLink(mobNum, event.url.origin);
            event.cookies.set('sessionid', result.auth.sessionId, { path: '/', maxAge: 60 * 60 * 24 * 7 });
            event.locals.sessionId = result.auth.sessionId;
            event.locals.user = {
                mobNum: result.auth.mobNum,
                name: result.auth.name,
                sessionId: result.auth.sessionId
            };
            return {
                success: true,
                messageText: result.messageText,
                link: result.link
            };
        } catch (err) {
            console.log(err);
            return fail(500, { message: 'Failed to generate login link.' });
        }
    },
    login: async (event) => {
        const data = await event.request.formData();
        const mobNum = data.get('mobNum');
        const otp = data.get('otp');
        if(mobNum?.toString().length !== 10){
            return fail(400, { message: 'Mobile Number is not valid' });
        }
        if(otp?.toString().length !== 6){
            return fail(400, { message: 'OTP is not valid' });
        }
        let result;
        try {
            result = loginWithOtp(mobNum.toString(), otp.toString());
        } catch (err) {
            console.log(err);
            return fail(500, { message: 'Failed to login. Please try again.' });
        }

        if (!result.ok || !result.auth) {
            return fail(400, { message: result.message });
        }

        event.cookies.set('sessionid', result.auth.sessionId, { path: '/', maxAge: 60 * 60 * 24 * 7 });
        event.locals.sessionId = result.auth.sessionId;
        event.locals.user = {
            mobNum: result.auth.mobNum,
            name: result.auth.name,
            sessionId: result.auth.sessionId
        };

        throw redirect(302, '/customer/order/new');
    }
 }
