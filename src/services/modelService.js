/**
 * 模型服务
 * 提供模型加载、上传和管理功能
 */

import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'
import { http } from '../utils/http'

/**
 * 模型服务类
 */
export class ModelService {
  constructor() {
    this.loaders = {
      glb: new GLTFLoader(),
      gltf: new GLTFLoader(),
      obj: new OBJLoader()
    }
  }

  /**
   * 加载前端静态模型
   * @param {string} path - 模型文件路径（相对于public目录）
   * @param {Function} onLoad - 加载成功回调
   * @param {Function} onProgress - 加载进度回调
   * @param {Function} onError - 加载失败回调
   */
  loadStaticModel(path, onLoad, onProgress, onError) {
    const extension = path.split('.').pop().toLowerCase()
    const loader = this.loaders[extension]
    
    if (!loader) {
      onError?.(new Error(`不支持的文件格式: ${extension}`))
      return
    }

    loader.load(
      path,
      (object) => {
        const model = object.scene || object
        this.normalizeModel(model)
        onLoad?.(model)
      },
      onProgress,
      onError
    )
  }

  /**
   * 从后端加载模型
   * @param {string} modelId - 模型ID
   * @param {Function} onLoad - 加载成功回调
   * @param {Function} onProgress - 加载进度回调
   * @param {Function} onError - 加载失败回调
   */
  async loadModelFromServer(modelId, onLoad, onProgress, onError) {
    try {
      const response = await fetch(`/api/models/${modelId}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const extension = modelId.split('.').pop().toLowerCase()
      const loader = this.loaders[extension]
      
      if (!loader) {
        URL.revokeObjectURL(url)
        onError?.(new Error(`不支持的文件格式: ${extension}`))
        return
      }

      loader.load(
        url,
        (object) => {
          const model = object.scene || object
          this.normalizeModel(model)
          URL.revokeObjectURL(url)
          onLoad?.(model)
        },
        onProgress,
        (error) => {
          URL.revokeObjectURL(url)
          onError?.(error)
        }
      )
    } catch (error) {
      onError?.(error)
    }
  }

  /**
   * 从文件对象加载模型（用于预览）
   * @param {File} file - 文件对象
   * @param {Function} onLoad - 加载成功回调
   * @param {Function} onProgress - 加载进度回调
   * @param {Function} onError - 加载失败回调
   */
  loadModelFromFile(file, onLoad, onProgress, onError) {
    const extension = file.name.split('.').pop().toLowerCase()
    const loader = this.loaders[extension]
    
    if (!loader) {
      onError?.(new Error(`不支持的文件格式: ${extension}`))
      return
    }

    const reader = new FileReader()
    
    reader.onload = (e) => {
      const url = e.target.result
      
      loader.load(
        url,
        (object) => {
          const model = object.scene || object
          this.normalizeModel(model)
          onLoad?.(model)
        },
        onProgress,
        onError
      )
    }
    
    reader.onerror = () => {
      onError?.(new Error('文件读取失败'))
    }
    
    reader.readAsDataURL(file)
  }

  /**
   * 获取后端模型列表
   * @returns {Promise<Array>} 模型列表
   */
  async getModelList() {
    try {
      return await http.get('/models')
    } catch (error) {
      console.error('获取模型列表失败:', error)
      return []
    }
  }

  /**
   * 上传模型到服务器
   * @param {File} file - 文件对象
   * @param {string} name - 模型名称
   * @returns {Promise<Object>} 上传结果
   */
  async uploadModel(file, name) {
    const formData = new FormData()
    formData.append('model', file)
    formData.append('name', name)
    
    try {
      return await http.post('/models/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
    } catch (error) {
      console.error('模型上传失败:', error)
      throw error
    }
  }

  /**
   * 删除模型
   * @param {string} modelId - 模型ID
   * @returns {Promise<Object>} 删除结果
   */
  async deleteModel(modelId) {
    try {
      return await http.delete(`/models/${modelId}`)
    } catch (error) {
      console.error('删除模型失败:', error)
      throw error
    }
  }

  /**
   * 更新模型信息
   * @param {string} modelId - 模型ID
   * @param {Object} data - 更新数据
   * @returns {Promise<Object>} 更新结果
   */
  async updateModel(modelId, data) {
    try {
      return await http.put(`/models/${modelId}`, data)
    } catch (error) {
      console.error('更新模型失败:', error)
      throw error
    }
  }

  /**
   * 标准化模型（自动调整位置和大小）
   * @param {THREE.Object3D} model - 模型对象
   */
  normalizeModel(model) {
    const box = new THREE.Box3().setFromObject(model)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z)
    
    if (maxDim > 0) {
      model.position.sub(center)
      model.scale.multiplyScalar(2 / maxDim)
    }
  }

  /**
   * 获取支持的文件格式
   * @returns {Array} 支持的格式列表
   */
  getSupportedFormats() {
    return ['glb', 'gltf', 'obj']
  }

  /**
   * 验证文件是否为支持的格式
   * @param {File} file - 文件对象
   * @returns {boolean} 是否支持
   */
  isValidFormat(file) {
    const extension = file.name.split('.').pop().toLowerCase()
    return Object.keys(this.loaders).includes(extension)
  }
}

/**
 * 创建模型服务实例
 * @returns {ModelService} 模型服务实例
 */
export const createModelService = () => {
  return new ModelService()
}

/**
 * 默认模型服务实例
 */
export const modelService = new ModelService()

export default modelService