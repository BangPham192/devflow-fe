import { App as AntdApp, ConfigProvider } from 'antd';
import AppRouter from './app/AppRouter';

export default function App() {
    return (
        <ConfigProvider theme={{ token: { colorPrimary: '#2563eb', borderRadius: 8 } }}>
            <AntdApp>
                <AppRouter />
            </AntdApp>
        </ConfigProvider>
    );
}
