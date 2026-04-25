/**
 * HTTP请求封装工具
 * 提供统一的请求管理、拦截器和错误处理
 */

/**
 * 默认配置
 */
const defaultConfig = {
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
}

/**
 * 请求拦截器
 * 在发送请求前执行
 * @param {Object} config - 请求配置
 * @returns {Object} 修改后的配置
 */
const requestInterceptor = (config) => {
  // 可以在这里添加认证token
  // const token = localStorage.getItem('token')
  // if (token) {
  //   config.headers.Authorization = `Bearer ${token}`
  // }
  return config
}

/**
 * 响应拦截器
 * 在处理响应前执行
 * @param {Object} response - 响应对象
 * @returns {Object} 处理后的响应数据
 */
const responseInterceptor = (response) => {
  return response.data
}

/**
 * 错误处理
 * @param {Error} error - 错误对象
 * @returns {Promise} 拒绝的Promise
 */
const errorHandler = (error) => {
  if (error.response) {
    // 请求已发送，服务器返回状态码
    const { status, data } = error.response
    console.error(`HTTP错误: ${status}`, data)
    
    switch (status) {
      case 400:
        console.error('请求参数错误')
        break
      case 401:
        console.error('未授权，请重新登录')
        // 可以在这里跳转到登录页
        break
      case 403:
        console.error('禁止访问')
        break
      case 404:
        console.error('资源未找到')
        break
      case 500:
        console.error('服务器内部错误')
        break
      default:
        console.error(`未知错误: ${status}`)
    }
  } else if (error.request) {
    // 请求已发送但未收到响应
    console.error('请求超时或网络错误')
  } else {
    // 请求配置错误
    console.error('请求配置错误:', error.message)
  }
  
  return Promise.reject(error)
}

/**
 * HTTP工具类
 */
class HttpClient {
  /**
   * 构造函数
   * @param {Object} config - 配置对象
   */
  constructor(config = {}) {
    this.config = { ...defaultConfig, ...config }
  }

  /**
   * 设置基础URL
   * @param {string} baseURL - 基础URL
   */
  setBaseURL(baseURL) {
    this.config.baseURL = baseURL
  }

  /**
   * 设置请求超时时间
   * @param {number} timeout - 超时时间（毫秒）
   */
  setTimeout(timeout) {
    this.config.timeout = timeout
  }

  /**
   * 发送请求
   * @param {Object} options - 请求选项
   * @returns {Promise} 请求Promise
   */
  async request(options) {
    const {
      url,
      method = 'GET',
      data = null,
      headers = {},
      params = null,
      timeout = this.config.timeout
    } = options

    // 合并配置
    const config = requestInterceptor({
      url: this.config.baseURL + url,
      method: method.toUpperCase(),
      headers: { ...this.config.headers, ...headers },
      timeout
    })

    // 构建URL参数
    let fullUrl = config.url
    if (params) {
      const queryString = new URLSearchParams(params).toString()
      fullUrl += '?' + queryString
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)

      const response = await fetch(fullUrl, {
        method: config.method,
        headers: config.headers,
        body: data ? JSON.stringify(data) : null,
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw {
          response: {
            status: response.status,
            data: await response.json().catch(() => ({ message: response.statusText }))
          }
        }
      }

      const responseData = await response.json()
      return responseInterceptor({ data: responseData })
    } catch (error) {
      return errorHandler(error)
    }
  }

  /**
   * GET请求
   * @param {string} url - 请求URL
   * @param {Object} params - URL参数
   * @param {Object} options - 额外选项
   * @returns {Promise} 请求Promise
   */
  get(url, params = null, options = {}) {
    return this.request({
      url,
      method: 'GET',
      params,
      ...options
    })
  }

  /**
   * POST请求
   * @param {string} url - 请求URL
   * @param {Object} data - 请求体数据
   * @param {Object} options - 额外选项
   * @returns {Promise} 请求Promise
   */
  post(url, data = null, options = {}) {
    return this.request({
      url,
      method: 'POST',
      data,
      ...options
    })
  }

  /**
   * PUT请求
   * @param {string} url - 请求URL
   * @param {Object} data - 请求体数据
   * @param {Object} options - 额外选项
   * @returns {Promise} 请求Promise
   */
  put(url, data = null, options = {}) {
    return this.request({
      url,
      method: 'PUT',
      data,
      ...options
    })
  }

  /**
   * DELETE请求
   * @param {string} url - 请求URL
   * @param {Object} params - URL参数
   * @param {Object} options - 额外选项
   * @returns {Promise} 请求Promise
   */
  delete(url, params = null, options = {}) {
    return this.request({
      url,
      method: 'DELETE',
      params,
      ...options
    })
  }

  /**
   * 上传文件
   * @param {string} url - 请求URL
   * @param {FormData} formData - 表单数据
   * @param {Object} options - 额外选项
   * @returns {Promise} 请求Promise
   */
  upload(url, formData, options = {}) {
    return this.request({
      url,
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      ...options
    })
  }

  /**
   * 下载文件
   * @param {string} url - 请求URL
   * @param {Object} params - URL参数
   * @param {string} fileName - 文件名
   * @returns {Promise} 请求Promise
   */
  async download(url, params = null, fileName = 'download') {
    let fullUrl = this.config.baseURL + url
    if (params) {
      const queryString = new URLSearchParams(params).toString()
      fullUrl += '?' + queryString
    }

    try {
      const response = await fetch(fullUrl)
      
      if (!response.ok) {
        throw new Error(`下载失败: ${response.status}`)
      }

      const blob = await response.blob()
      const urlObject = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = urlObject
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(urlObject)
    } catch (error) {
      return errorHandler(error)
    }
  }
}

/**
 * 创建HTTP客户端实例
 * @param {Object} config - 配置对象
 * @returns {HttpClient} HTTP客户端实例
 */
export const createHttpClient = (config = {}) => {
  return new HttpClient(config)
}

/**
 * 默认HTTP客户端实例
 */
export const http = new HttpClient()

export default http