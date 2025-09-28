import * as vscode from 'vscode';

import { ProviderManager } from './providerManager';


class Authorization{
    public async login() {

        const providerManager = ProviderManager.getInstance();
        const [username, password] = providerManager.getCredentials();

        vscode.window.showInformationMessage(`Пытаемся войти как ${username}...`);

        try {
            // Пытаемся войти на сайт
            const success = await this.loginToWebsite(username, password);
            
            if (success) {
                vscode.window.showInformationMessage(`Успешный вход для ${username}!`);
            } else {
                vscode.window.showErrorMessage('Ошибка входа! Проверь логин/пароль');
            }
        } catch (error) {
            vscode.window.showErrorMessage(`Ошибка соединения: ${error}`);
        }
    }

    private async loginToWebsite(username: string, password: string): Promise<boolean> {

        const loginUrl = "https://fresh.nsuts.ru/nsuts-new/login";

        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        try {
            const response = await fetch(loginUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData
            });

            // Проверяем успешность входа
            // Обычно успешный вход возвращает статус 200 или 302 (редирект)
            if (response.ok || response.status === 302) {
                return true; // Успешный вход
            } else {
                return false; // Ошибка входа
            }
        } catch (error) {
            throw new Error(`Не удалось соединиться с сайтом: ${error}`);
        }
    }
        
}

export { Authorization };
