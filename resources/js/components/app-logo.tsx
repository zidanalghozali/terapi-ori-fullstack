import { Heart } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                <Heart className="size-5 fill-current text-white" />
            </div>

            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-bold">
                    Terapi Ori
                </span>
                <span className="truncate text-xs leading-tight text-muted-foreground">
                    Sistem Informasi Pasien
                </span>
            </div>
        </>
    );
}
