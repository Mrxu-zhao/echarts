#!/bin/bash

# ECharts可视化系统部署脚本 v2.0.0
# 修改说明: 基于优化文档v2.0.0，简化部署流程，减少配置步骤

set -e

echo "🚀 ECharts可视化系统部署脚本"
echo "=================================="

# 检查Node.js版本
check_node_version() {
    echo "📋 检查Node.js版本..."
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        echo "✅ Node.js版本: $NODE_VERSION"
        
        # 检查版本是否>=16.0.0
        if [[ "${NODE_VERSION#v}" < "16.0.0" ]]; then
            echo "❌ Node.js版本过低，需要16.0.0或更高版本"
            exit 1
        fi
    else
        echo "❌ 未安装Node.js，请先安装Node.js 16.0.0或更高版本"
        exit 1
    fi
}

# 安装依赖
install_dependencies() {
    echo "📦 安装项目依赖..."
    
    # 检查是否存在package-lock.json
    if [ -f "package-lock.json" ]; then
        echo "使用npm安装依赖..."
        npm ci --silent
    elif [ -f "pnpm-lock.yaml" ]; then
        echo "使用pnpm安装依赖..."
        pnpm install --silent
    else
        echo "使用npm安装依赖..."
        npm install --silent
    fi
    
    echo "✅ 依赖安装完成"
}

# 运行测试
run_tests() {
    echo "🧪 运行测试套件..."
    
    # 运行单元测试
    npm run test:unit
    
    # 运行组件测试
    npm run test:unit -- --run src/components/
    
    echo "✅ 测试通过"
}

# 构建项目
build_project() {
    echo "🔨 构建项目..."
    
    # 清理旧构建文件
    rm -rf dist
    
    # 运行构建
    npm run build
    
    echo "✅ 项目构建完成"
}

# 运行性能测试
run_performance_tests() {
    echo "⚡ 运行性能测试..."
    
    # 检查构建文件大小
    if [ -d "dist" ]; then
        BUILD_SIZE=$(du -sh dist | cut -f1)
        echo "📊 构建文件大小: $BUILD_SIZE"
        
        # 检查主要文件大小
        MAIN_JS_SIZE=$(find dist -name "*.js" -type f -exec ls -la {} \; | sort -k5 -nr | head -1 | awk '{print $5}')
        MAIN_CSS_SIZE=$(find dist -name "*.css" -type f -exec ls -la {} \; | sort -k5 -nr | head -1 | awk '{print $5}')
        
        echo "📄 主JS文件大小: $((MAIN_JS_SIZE / 1024))KB"
        echo "📄 主CSS文件大小: $((MAIN_CSS_SIZE / 1024))KB"
        
        # 性能警告
        if [ "$MAIN_JS_SIZE" -gt 524288 ]; then  # 512KB
            echo "⚠️  主JS文件过大，建议优化"
        fi
    fi
    
    echo "✅ 性能测试完成"
}

# 部署到不同环境
deploy_to_environment() {
    local env=$1
    echo "🌍 部署到$env环境..."
    
    case $env in
        "development")
            echo "开发环境部署完成"
            echo "访问地址: http://localhost:3000"
            ;;
        "staging")
            echo "预发布环境部署完成"
            echo "请配置服务器部署路径"
            ;;
        "production")
            echo "生产环境部署完成"
            echo "请配置CDN和域名"
            ;;
        *)
            echo "未知环境: $env"
            exit 1
            ;;
    esac
}

# 健康检查
health_check() {
    echo "🏥 运行健康检查..."
    
    # 检查构建文件
    if [ ! -d "dist" ]; then
        echo "❌ 构建文件不存在"
        exit 1
    fi
    
    # 检查关键文件
    if [ ! -f "dist/index.html" ]; then
        echo "❌ index.html文件不存在"
        exit 1
    fi
    
    # 检查JavaScript文件
    JS_FILES=$(find dist -name "*.js" | wc -l)
    if [ "$JS_FILES" -eq 0 ]; then
        echo "❌ JavaScript文件不存在"
        exit 1
    fi
    
    echo "✅ 健康检查通过"
    echo "📊 构建统计:"
    echo "   - HTML文件: $(find dist -name "*.html" | wc -l)"
    echo "   - JS文件: $JS_FILES"
    echo "   - CSS文件: $(find dist -name "*.css" | wc -l)"
    echo "   - 资源文件: $(find dist -name "*.png" -o -name "*.jpg" -o -name "*.svg" | wc -l)"
}

# 显示使用说明
show_usage() {
    echo ""
    echo "📖 使用说明:"
    echo "  ./deploy.sh [环境] [选项]"
    echo ""
    echo "环境选项:"
    echo "  development  - 开发环境 (默认)"
    echo "  staging      - 预发布环境"
    echo "  production   - 生产环境"
    echo ""
    echo "选项:"
    echo "  --skip-tests - 跳过测试步骤"
    echo "  --fast       - 快速部署 (跳过测试和性能检查)"
    echo "  --help       - 显示帮助信息"
    echo ""
    echo "示例:"
    echo "  ./deploy.sh development"
    echo "  ./deploy.sh production --fast"
    echo "  ./deploy.sh --help"
}

# 主函数
main() {
    local env="development"
    local skip_tests=false
    local fast_mode=false
    
    # 解析参数
    for arg in "$@"; do
        case $arg in
            --help)
                show_usage
                exit 0
                ;;
            --skip-tests)
                skip_tests=true
                ;;
            --fast)
                fast_mode=true
                skip_tests=true
                ;;
            development|staging|production)
                env=$arg
                ;;
            *)
                echo "未知参数: $arg"
                show_usage
                exit 1
                ;;
        esac
    done
    
    echo "🎯 部署目标: $env环境"
    echo ""
    
    # 执行部署流程
    check_node_version
    install_dependencies
    
    if [ "$skip_tests" = false ]; then
        run_tests
    else
        echo "⏭️  跳过测试步骤"
    fi
    
    build_project
    
    if [ "$fast_mode" = false ]; then
        run_performance_tests
    else
        echo "⏭️  跳过性能检查"
    fi
    
    health_check
    deploy_to_environment $env
    
    echo ""
    echo "🎉 部署完成!"
    echo "=================================="
    
    # 显示下一步操作
    case $env in
        "development")
            echo "💡 下一步:"
            echo "   1. 运行 'npm run dev' 启动开发服务器"
            echo "   2. 访问 http://localhost:3000 查看应用"
            echo "   3. 查看 USAGE.md 获取详细使用说明"
            ;;
        "staging"|"production")
            echo "💡 下一步:"
            echo "   1. 配置服务器环境"
            echo "   2. 上传dist文件夹到服务器"
            echo "   3. 配置Web服务器 (Nginx/Apache)"
            echo "   4. 查看 USAGE.md 获取部署详情"
            ;;
    esac
}

# 脚本入口
main "$@"