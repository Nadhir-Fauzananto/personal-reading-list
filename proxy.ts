import {auth} from "@/lib/auth"

export default auth((req) => {     
    const isLoggedIn = !!req.auth;
    const isOnProtectedRoute = 
        //req.nextUrl.pathname.startsWith("/books") ||
        //req.nextUrl.pathname.startsWith("/search") ||
        req.nextUrl.pathname.startsWith("/dashboard")
        
    if (isOnProtectedRoute && !isLoggedIn) {
        return Response.redirect(new URL("/login", req.nextUrl));
    }
});

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"]
};
