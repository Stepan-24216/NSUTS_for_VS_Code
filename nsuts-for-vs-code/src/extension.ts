import * as vscode from 'vscode';
import { NsutsViewProvider } from './interface';
import { ProviderManager } from './providerManager';
import { Authorization } from './authorization';

export function activate(context: vscode.ExtensionContext) {
    const provider = new NsutsViewProvider(context.extensionUri);
    
    // ↓↓↓ ВАЖНО: регистрируем провайдер СРАЗУ
    ProviderManager.getInstance().setProvider(provider);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            NsutsViewProvider.viewType,
            provider
        )
    );
}