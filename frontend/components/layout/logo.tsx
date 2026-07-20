interface LogoProps {
    className?: string;
}

export function Logo({ className }: LogoProps) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className={className}
            role="img"
            aria-label="Konbin.io"
        >
            <rect width="24" height="24" rx="5" fill="#26221E"/>
            <path d="M12 4a3 3 0 0 0-2.6 1.5L4.6 14.2a3 3 0 0 0 2.6 4.3h9.6a3 3 0 0 0 2.6-4.3l-4.8-8.7A3 3 0 0 0 12 4z" fill="#F5EFE6"/>
            <path d="M9 13.5v5M12 12.5v6M15 13.5v5" stroke="#D85A30" strokeWidth="2" strokeLinecap="round"/>
        </svg>
    );
}
