import { usePathname } from "next/navigation";
import { IconType } from "react-icons";
import { HiOutlineUserAdd, HiOutlineUserGroup } from "react-icons/hi";
import { HiHome, HiCog } from "react-icons/hi2";

interface HeaderInfo {
    title: string;
    description: string;
    icon?: IconType;
}

export const useHeader = () => {

    const pathname = usePathname();
    const path = pathname ? pathname.replace(/\/$/, "") : "";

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
        "/user": {
            title: "User Dashboard",
            description: "Welcome to your dashboard!",
            icon: HiHome,
        },
        "/user/usersettings": {
            title: "User Settings",
            description: "Manage your account settings and preferences",
            icon: HiCog,
        }
    };

//fallback header
    return headerData[path] || {
        title: "Overview",
        description: "Welcome to LindoLAB!",
        icon: HiOutlineUserGroup,
    };
}