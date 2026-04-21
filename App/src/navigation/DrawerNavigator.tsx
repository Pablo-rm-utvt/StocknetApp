import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { useWindowDimensions } from "react-native";
import { Scraping } from "../screens/Scraping";
import { Search } from "../screens/Search";
import { Home } from "../screens/Home";
import { Profile } from "../screens/Profile";
import { ProductName } from "../screens/ProductName";
import { ProductDetail } from "../screens/ProductDetail";
import { ShoppingList } from "../screens/ShoppingList";
import { ChangePassword } from "../screens/ChangePassword";
import { DrawerMenu } from "../components/DrawerMenu";

export type RootDrawerNavigator = {
    Home: undefined;
    Search: undefined;
    Scraping: undefined;
    ShoppingList: undefined;
    Profile: undefined;
    ChangePassword: undefined;
    ProductName: { nombre: string };
    ProductDetail: { id: number };
}

const Navigator = () => {

    const Drawer = createDrawerNavigator<RootDrawerNavigator>();
    const { width } = useWindowDimensions();

    return( 
        <Drawer.Navigator
            initialRouteName="Home"
            screenOptions={{
                headerShown: true,
                drawerType: width >= 768 ? "permanent" : "front",
                drawerPosition: "right",
                drawerStyle: {
                    backgroundColor: "#0f172a",
                    width: width * 0.75,
                    borderLeftWidth: 1,
                    borderLeftColor: "#1e293b",
                },
                headerStyle: {
                    backgroundColor: "#0f172a",
                    borderBottomWidth: 1,
                    borderBottomColor: "#1e293b",
                },
                headerTintColor: "white",
                headerTitleStyle: {
                    fontWeight: "600",
                },
            }}
            drawerContent={ (props) => <DrawerMenu {...props}/> }
        >
            <Drawer.Screen
                name="Home"
                component={Home}
                options={{
                    title: "Inicio",
                }}
            />
            <Drawer.Screen
                name="Search"
                component={Search}
                options={{
                    title: "Registro de Productos",
                }}
            />
            <Drawer.Screen
                name="Scraping"
                component={Scraping}
                options={{
                    title: "Web Scraping",
                }}
            />
            <Drawer.Screen
                name="ShoppingList"
                component={ShoppingList}
                options={{
                    title: "Lista de Compras",
                }}
            />
            <Drawer.Screen
                name="Profile"
                component={Profile}
                options={{
                    title: "Mi Perfil",
                }}
            />
            <Drawer.Screen
                name="ChangePassword"
                component={ChangePassword}
                options={{
                    title: "Cambiar Contraseña",
                }}
            />
            <Drawer.Screen
                name="ProductName"
                component={ProductName}
                options={{
                    title: "Resultados de Búsqueda",
                }}
            />
            <Drawer.Screen
                name="ProductDetail"
                component={ProductDetail}
                options={{
                    title: "Detalles del Producto",
                }}
            />
        </Drawer.Navigator>
    );
}

export const DrawerNavigator = () => {
    //const { authState } = useContext( AuthContext );
    return <Navigator/>;
    //return ( authState.isLoggedIn ) ? <Navigator/> : <LoginScreen/>;
}