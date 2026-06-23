import { Link } from "@inertiajs/react";

export default function GuestLayout({
    title = '',
    description = '',
    children,
}: {
    title?: string;
    description?: string;
    children: React.ReactNode;
}) {
    return (
        <>
            <div className="grid min-h-svh lg:grid-cols-2">
                <div className="relative hidden bg-muted lg:block">
                    <span>Right side</span>
                    {/* <img
                        src="/images/auth-bg.png"
                        alt="Image"
                        className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
                    /> */}
                </div>
                <div className="flex flex-col gap-4 p-6 md:p-10">
                    <div className="flex justify-center gap-2 md:justify-start">
                        <Link href="/">
                            <img src="/images/logo-black.svg" alt="App Logo" />
                        </Link>
                    </div>
                    <div className="flex flex-1 items-center justify-center">
                        <div className="space-y-2 text-center">
                            <h1 className="text-xl font-medium">{title}</h1>
                            <p className="text-center text-sm text-muted-foreground">
                                {description}
                            </p>
                        </div>
                        <div className="w-full max-w-xs">{children}</div>
                    </div>
                </div>

            </div>

            {/* <Toaster /> */}
        </>
    );
}
