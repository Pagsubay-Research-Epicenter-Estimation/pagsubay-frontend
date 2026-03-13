import { usePathname } from "next/navigation";
import { IconType } from "react-icons";
import { HiOutlineUserAdd, HiOutlineUserGroup } from "react-icons/hi";

interface HeaderInfo {
    title: string;
    description: string;
    icon?: IconType;
}

export const useHeader = () => {

    const pathname = usePathname();

    const headerData: Record<string, HeaderInfo> = {
        /* temporary routes names*/
        "/userManagement": {
            title: "User Management",
            description: "Create, edit, and deactivate user accounts",
            icon: HiOutlineUserGroup,
        },
        "/kycApproval": {
            title: "KYC Management Page",
            description: "Manage KYC submissions",
            icon: HiOutlineUserAdd,
        },
    };

//fallback header
    return headerData[pathname] || {
        title: "Overview",
        description: "Welcome to LindoLAB!",
        icon: HiOutlineUserGroup,
    };
}