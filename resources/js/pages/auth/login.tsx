import { Form, Head, Link } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
// import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
/* @chisel-registration */
import { register } from '@/routes';
/* @end-chisel-registration */
import { store } from '@/routes/login';
import { request } from '@/routes/password';
/* @chisel-passkeys */
import PasskeyVerify from '@/components/passkey-verify';
/* @end-chisel-passkeys */

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <>
            <Head title="Log in" />

            {/* @chisel-passkeys */}
            <PasskeyVerify />
            {/* @end-chisel-passkeys */}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email" className="text-[14px] text-[#666666] font-normal">Email address or Phone Number</Label>
                                <Input
                                    id="email"
                                    type="text"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    className="text-[#666666]"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password" className="text-[14px] text-[#666666] font-normal">Password</Label>
                                    <div onClick={() => setShowPassword((prev) => !prev)} className="ml-auto flex items-center space-x-3 text-[#666666]">
                                        {showPassword ? (
                                            <>
                                                <EyeOff className="w-[24px] h-[24px]" />
                                                <span className="text-[18px] font-regular">  Hide</span>
                                            </>
                                        ) : (
                                            <>
                                                <Eye className="w-[24px] h-[24px]" />
                                                <span className="text-[18px] font-regular">  Show</span>
                                            </>
                                        )
                                    }

                                    </div>

                                    {/* {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-sm text-[#666666]"
                                            tabIndex={5}
                                        >
                                            Forgot your password?
                                        </TextLink>
                                    )} */}
                                </div>
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    className="text-[#666666]"
                                />
                                {/* <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Password"
                                /> */}
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        tabIndex={3}
                                    />
                                    <Label htmlFor="remember" className="text-[14px] text-[#333333] font-regular">Remember me</Label>
                                </div>
                                <div>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-sm text-[#333333]"
                                            tabIndex={5}
                                        >
                                            Forgot your password?
                                        </TextLink>
                                    )}
                                </div>
                            </div>

                            <span className='text-base text-[#333333]'>By continuing, you agree to the {" "}
                                <Link href="#" className='underline decoration-0'>Terms of use </Link> {" "}
                                and <Link href="#" className='underline decoration-0'>Privacy Policy</Link>. </span>
                            <Button
                                type="submit"
                                style={{
                                    background: '#FFE01B',
                                    borderWidth: '1.5px 1.5px 4px 1.5px',
                                    borderStyle: 'solid',
                                    borderColor: '#CCB315',
                                    padding: '10px 24px',
                                    color: '#0C0C0C',
                                    fontWeight: 600,
                                }}
                                className="cursor-pointer mt-4 w-full h-[47px] hover:opacity-90"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Login to My Account
                            </Button>
                        </div>

                        {/* @chisel-registration */}
                        <div className="text-center text-[16px] text-[#666666]">
                            Don't have an account?{' '}
                            <TextLink href={register()} tabIndex={5} className='text-[#111111] font-medium'>
                                Sign up Free
                            </TextLink>
                        </div>
                        {/* @end-chisel-registration */}
                    </>
                )}
            </Form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Welcome back!',
    description: 'Login to see your stock, sales, and customers.',
};
