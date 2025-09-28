import * as vscode from 'vscode';

import { ProviderManager } from './providerManager';
import { Authorization } from './authorization';

export class NsutsViewProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'nsuts-view';

    private currentUsername: string = '';
    private currentPassword: string = '';

    constructor(private readonly extensionUri: vscode.Uri) {}

    resolveWebviewView(
        webviewView: vscode.WebviewView,
        _context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.extensionUri]
        };

        webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);

        // слушаем сообщения от webview
         webviewView.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'login':
                    this.currentUsername = message.username;
                    this.currentPassword = message.password;
                    
                    // ↓↓↓ ВАЖНО: уведомляем менеджер о новых данных
                    ProviderManager.getInstance().setProvider(this);
            
                    // Сразу пытаемся войти на сайт!
                    const auth = new Authorization();
                    auth.login(); // Это теперь будет делать реальный вход
                    
                    vscode.window.showInformationMessage(
                        `Пытаемся войти как ${message.username}...`
                    );
                    break;
            }
        });
    }

    public getLoginAndPassword(): [string,string]{
        return [this.currentUsername,this.currentPassword]
    }

    private getHtmlForWebview(webview: vscode.Webview): string {
        // Получаем текущую тему VS Code
        const isDarkTheme = vscode.window.activeColorTheme.kind === vscode.ColorThemeKind.Dark;
        const buttonColor = isDarkTheme ? '#ffffff' : '#000000';
        const buttonTextColor = isDarkTheme ? '#000000' : '#ffffff';

        return /* html */ `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                    body {
                        font-family: var(--vscode-font-family);
                        padding: 20px;
                        text-align: center;
                        background-color: var(--vscode-editor-background);
                        color: var(--vscode-foreground);
                    }
                    h1 {
                        font-size: 24px;
                        font-weight: bold;
                        margin-bottom: 30px;
                        color: var(--vscode-foreground);
                    }
                    input {
                        display: block;
                        margin: 10px auto;
                        padding: 8px;
                        width: 80%;
                        max-width: 300px;
                        border: 1px solid var(--vscode-input-border);
                        border-radius: 4px;
                        font-size: 14px;
                        background-color: var(--vscode-input-background);
                        color: var(--vscode-input-foreground);
                    }
                    input::placeholder {
                        color: var(--vscode-input-placeholderForeground);
                    }
                    button {
                        margin-top: 20px;
                        padding: 10px 20px;
                        background-color: ${buttonColor};
                        color: ${buttonTextColor};
                        border: none;
                        border-radius: 5px;
                        font-size: 14px;
                        cursor: pointer;
                        font-weight: bold;
                        transition: all 0.3s ease;
                    }
                    button:hover {
                        opacity: 0.9;
                        transform: translateY(-1px);
                    }
                    .icon {
                        width: 20px;
                        height: 20px;
                        display: inline-block;
                        margin-right: 8px;
                        vertical-align: middle;
                        color: var(--vscode-foreground);
                    }
                </style>
            </head>
            <body>
                <h1>
                    <span class="icon">
                        <svg viewBox="0 0 50 50" fill="currentColor">
                            <path d="M70 250 l0 -220 50 0 50 0 0 122 0 121 87 -121 86 -122 44 0 43 0 0
                            220 0 220 -50 0 -50 0 0 -122 0 -122 -86 122 -86 122 -44 0 -44 0 0 -220z
                            m156 65 c51 -72 99 -131 108 -133 14 -3 16 13 16 132 l0 136 30 0 30 0 0 -201
                            0 -200 -22 3 c-16 2 -50 42 -114 133 -51 72 -99 131 -108 133 -14 3 -16 -13
                            -16 -132 l0 -136 -30 0 -30 0 0 201 0 200 22 -3 c16 -2 50 -42 114 -133z"/>
                        </svg>
                    </span>
                    NSUTS for VS Code
                </h1>
                <input type="text" id="username" placeholder="Логин" />
                <input type="password" id="password" placeholder="Пароль" />
                <button id="loginBtn">Войти</button>

                <script>
                    const vscode = acquireVsCodeApi();
                    document.getElementById('loginBtn').addEventListener('click', () => {
                        const username = document.getElementById('username').value;
                        const password = document.getElementById('password').value;
                        vscode.postMessage({ command: 'login', username, password });
                    });
                </script>
            </body>
            </html>
        `;
    }
}

